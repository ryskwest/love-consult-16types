import { NextResponse } from "next/server";
import { SYSTEM_PROMPT, buildUserMessage } from "@/lib/systemPrompt";
import {
  MAX_MESSAGE_LENGTH,
  SITUATIONS,
  TYPE_GROUPS,
  type Advice,
  type ConsultErrorCode,
  type ConsultInput,
  type PartnerType,
  type Situation,
  type TypeCode,
} from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const DEFAULT_MODEL = "claude-sonnet-5-5"; // ANTHROPIC_MODEL が未設定のときだけ使う
const MAX_OUTPUT_TOKENS = 1500;
const UPSTREAM_TIMEOUT_MS = 45_000;
const MAX_BODY_CHARS = 4_000; // 500文字の相談内容に対して十分な余裕

const TYPE_CODES: readonly string[] = TYPE_GROUPS.flatMap((g) => g.types);
const SITUATION_IDS: readonly string[] = SITUATIONS.map((s) => s.id);

// ---------------------------------------------------------------------------
// 共通のエラー応答。詳細(APIキー・上流のエラー本文・相談内容)は返さない。
// ---------------------------------------------------------------------------
const STATUS_BY_CODE: Record<ConsultErrorCode, number> = {
  invalid_request: 400,
  message_too_long: 400,
  rate_limited: 429,
  server_misconfigured: 500,
  upstream_error: 502,
  invalid_response: 502,
  timeout: 504,
  network: 500, // クライアント側専用。ここでは使わない
};

function fail(code: ConsultErrorCode) {
  return NextResponse.json({ error: code }, { status: STATUS_BY_CODE[code] });
}

// ---------------------------------------------------------------------------
// 簡易レート制限(同じIPから10分間に10回まで)。
// サーバーレス環境ではインスタンスごとのメモリなので、あくまで気休めの対策。
// 本格的に守るなら Anthropic コンソールで利用上限(Spend limit)も設定しておく。
// ---------------------------------------------------------------------------
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const hits = new Map<string, number[]>();

function isRateLimited(req: Request): boolean {
  const ip =
    req.headers.get("x-nf-client-connection-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 1000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  return false;
}

// ---------------------------------------------------------------------------
// リクエストの検証
// ---------------------------------------------------------------------------
function parseInput(body: unknown): ConsultInput | ConsultErrorCode {
  if (typeof body !== "object" || body === null) return "invalid_request";
  const b = body as Record<string, unknown>;

  if (typeof b.myType !== "string" || !TYPE_CODES.includes(b.myType)) {
    return "invalid_request";
  }
  if (
    typeof b.partnerType !== "string" ||
    !(b.partnerType === "unknown" || TYPE_CODES.includes(b.partnerType))
  ) {
    return "invalid_request";
  }
  if (typeof b.situation !== "string" || !SITUATION_IDS.includes(b.situation)) {
    return "invalid_request";
  }
  if (typeof b.message !== "string") return "invalid_request";

  const message = b.message.trim();
  if (message.length === 0) return "invalid_request";
  // 画面側のカウンターと同じ数え方(String.length)で上限を判定する
  if (message.length > MAX_MESSAGE_LENGTH) return "message_too_long";

  return {
    myType: b.myType as TypeCode,
    partnerType: b.partnerType as PartnerType,
    situation: b.situation as Situation,
    message,
  };
}

// ---------------------------------------------------------------------------
// AIの返答(JSON)の検証。形が違えば null を返す。
// ---------------------------------------------------------------------------
function nonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function toAdvice(raw: unknown): Advice | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;

  if (
    !nonEmptyString(r.summary) ||
    !nonEmptyString(r.myTendency) ||
    !nonEmptyString(r.partnerTendency) ||
    !nonEmptyString(r.sampleMessage) ||
    !nonEmptyString(r.closing) ||
    !Array.isArray(r.actions)
  ) {
    return null;
  }

  const actions: Advice["actions"] = [];
  for (const a of r.actions) {
    if (typeof a !== "object" || a === null) return null;
    const { title, body } = a as Record<string, unknown>;
    if (!nonEmptyString(title) || !nonEmptyString(body)) return null;
    actions.push({ title: title.trim(), body: body.trim() });
  }
  if (actions.length === 0) return null;

  return {
    summary: r.summary.trim(),
    myTendency: r.myTendency.trim(),
    partnerTendency: r.partnerTendency.trim(),
    actions: actions.slice(0, 3),
    sampleMessage: r.sampleMessage.trim(),
    closing: r.closing.trim(),
  };
}

// ---------------------------------------------------------------------------
// POST /api/consult
// ---------------------------------------------------------------------------
export async function POST(req: Request) {
  if (isRateLimited(req)) return fail("rate_limited");

  // APIキーはサーバーの環境変数からだけ読む(NEXT_PUBLIC_ は付けない)
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("[consult] ANTHROPIC_API_KEY is not set");
    return fail("server_misconfigured");
  }
  const model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;

  // 本文を読む(巨大なリクエストは先に弾く)
  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_CHARS) return fail("invalid_request");
    body = JSON.parse(text);
  } catch {
    return fail("invalid_request");
  }

  const parsed = parseInput(body);
  if (typeof parsed === "string") return fail(parsed);

  // Anthropic API を呼ぶ
  let upstream: Response;
  try {
    upstream = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model,
        max_tokens: MAX_OUTPUT_TOKENS,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: buildUserMessage(parsed) }],
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (e) {
    if (e instanceof Error && e.name === "TimeoutError") return fail("timeout");
    console.error("[consult] upstream request failed");
    return fail("upstream_error");
  }

  if (!upstream.ok) {
    // 相談内容や鍵をログに残さないよう、ステータスとエラー種別だけ記録する
    let errorType = "unknown";
    try {
      const errBody = (await upstream.json()) as { error?: { type?: string } };
      errorType = errBody.error?.type ?? errorType;
    } catch {
      /* 本文が読めなくても問題ない */
    }
    console.error(`[consult] upstream status=${upstream.status} type=${errorType}`);
    return fail("upstream_error");
  }

  // 返答を取り出して、JSONとして読む(失敗したらエラー扱い)
  let advice: Advice | null = null;
  try {
    const data = (await upstream.json()) as {
      stop_reason?: string;
      content?: { type: string; text?: string }[];
    };
    if (data.stop_reason !== "max_tokens") {
      const text = (data.content ?? [])
        .filter((c) => c.type === "text" && typeof c.text === "string")
        .map((c) => c.text)
        .join("")
        .trim();
      advice = toAdvice(JSON.parse(text));
    }
  } catch {
    advice = null;
  }

  if (!advice) {
    console.error("[consult] response was not valid advice JSON");
    return fail("invalid_response");
  }

  return NextResponse.json({ advice });
}
