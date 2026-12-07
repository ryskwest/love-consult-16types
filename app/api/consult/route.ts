import { NextResponse } from "next/server";
import { SYSTEM_PROMPT, buildUserMessage } from "@/lib/systemPrompt";
import {
  MAX_MESSAGE_LENGTH,
  RATE_LIMIT_PER_HOUR,
  SITUATIONS,
  TYPE_GROUPS,
  type Advice,
  type ConsultErrorCode,
  type ConsultInput,
  type PartnerType,
  type SafetyConcern,
  type Situation,
  type TypeCode,
} from "@/lib/types";

// プライバシー方針: 相談内容(message)は、保存しない・ログに出さない。
//  - console.log / console.error に、リクエスト本文・相談内容・AIの返答を渡さないこと
//  - 記録してよいのは、上流APIのステータスコードとエラー種別だけ
//  - 応答には Cache-Control: no-store を付け、途中のキャッシュにも残さない
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const DEFAULT_MODEL = "claude-sonnet-5-5"; // ANTHROPIC_MODEL が未設定のときだけ使う
const MAX_OUTPUT_TOKENS = 2500; // 7項目のJSONが途中で切れない余裕をみる
const UPSTREAM_TIMEOUT_MS = 45_000;
const MAX_BODY_CHARS = 4_000; // 500文字の相談内容に対して十分な余裕

const TYPE_CODES: readonly string[] = TYPE_GROUPS.flatMap((g) => g.types);
const SITUATION_IDS: readonly string[] = SITUATIONS.map((s) => s.id);

// ---------------------------------------------------------------------------
// 共通の応答。詳細(APIキー・上流のエラー本文・相談内容)は返さない。
// ---------------------------------------------------------------------------
const NO_STORE = { "Cache-Control": "no-store" };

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

function fail(code: ConsultErrorCode, headers: Record<string, string> = {}) {
  return NextResponse.json(
    { error: code },
    { status: STATUS_BY_CODE[code], headers: { ...NO_STORE, ...headers } },
  );
}

// ---------------------------------------------------------------------------
// 簡易レート制限(同じIPから1時間に RATE_LIMIT_PER_HOUR 回まで)。
// - IPアドレスと時刻は、このサーバープロセスのメモリ上にだけ置く(ディスクやDBには保存しない)。
// - サーバーレス環境ではインスタンスごとに別のメモリなので、完全な制限ではなく「歯止め」程度。
//   厳密にしたいときは、Netlify Blobs や外部のKVストアなど共有の保存先に置き換える。
// - 上流のAPIが失敗したときは、利用者のせいではないので回数を戻す(refund)。
// ---------------------------------------------------------------------------
const RATE_WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

function clientIp(req: Request): string {
  return (
    req.headers.get("x-nf-client-connection-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

type RateResult =
  | { allowed: true; refund: () => void }
  | { allowed: false; retryAfterSec: number };

function consumeRateLimit(ip: string): RateResult {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_PER_HOUR) {
    hits.set(ip, recent);
    const retryAfterSec = Math.ceil((recent[0] + RATE_WINDOW_MS - now) / 1000);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  hits.set(ip, recent);

  // 古い記録のお掃除(メモリが増え続けないように)
  if (hits.size > 1000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
    }
  }

  return {
    allowed: true,
    refund: () => {
      const list = hits.get(ip);
      if (!list) return;
      const i = list.lastIndexOf(now);
      if (i >= 0) list.splice(i, 1);
      if (list.length === 0) hits.delete(ip);
    },
  };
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

/** 空でない文字列だけの配列にして、最大 max 件に切る。1件でも不正なら null */
function toStringList(v: unknown, max: number): string[] | null {
  if (!Array.isArray(v)) return null;
  const list: string[] = [];
  for (const item of v) {
    if (!nonEmptyString(item)) return null;
    list.push(item.trim());
  }
  return list.length > 0 ? list.slice(0, max) : null;
}

const SAFETY_VALUES: readonly string[] = ["none", "self_harm", "abuse", "both"];

function toAdvice(raw: unknown): Advice | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;

  if (
    !nonEmptyString(r.partnerTendency) ||
    !nonEmptyString(r.combination) ||
    !nonEmptyString(r.todayStep)
  ) {
    return null;
  }

  const approach = toStringList(r.approach, 3);
  const avoid = toStringList(r.avoid, 3);
  const messages = toStringList(r.messages, 2);
  if (!approach || !avoid || !messages) return null;

  // 窓口案内の判断。欠けていたり想定外の値でも、返答全体は捨てず "none" とみなす
  // (画面側のキーワードチェックが別に働くため)
  const safetyConcern: SafetyConcern =
    typeof r.safetyConcern === "string" && SAFETY_VALUES.includes(r.safetyConcern)
      ? (r.safetyConcern as SafetyConcern)
      : "none";

  return {
    safetyConcern,
    partnerTendency: r.partnerTendency.trim(),
    combination: r.combination.trim(),
    approach,
    avoid,
    messages,
    todayStep: r.todayStep.trim(),
  };
}

// ---------------------------------------------------------------------------
// POST /api/consult
// ---------------------------------------------------------------------------
export async function POST(req: Request) {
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

  // 入力が正しいと分かってから回数を数える(不正なリクエストでは消費しない)
  const rate = consumeRateLimit(clientIp(req));
  if (!rate.allowed) {
    return fail("rate_limited", { "Retry-After": String(rate.retryAfterSec) });
  }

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
    rate.refund();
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
    rate.refund();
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

  return NextResponse.json({ advice }, { headers: NO_STORE });
}
