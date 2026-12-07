import {
  RATE_LIMIT_PER_HOUR,
  type Advice,
  type ConsultErrorCode,
  type ConsultInput,
} from "./types";

const CLIENT_TIMEOUT_MS = 60_000;

export class ConsultError extends Error {
  readonly code: ConsultErrorCode;

  constructor(code: ConsultErrorCode) {
    super(code);
    this.name = "ConsultError";
    this.code = code;
  }
}

/** エラー画面に出す文言 */
export const ERROR_MESSAGES: Record<ConsultErrorCode, string> = {
  invalid_request: "入力内容に問題がありました。内容を確認して、もう一度お試しください。",
  message_too_long: "相談内容が500文字を超えています。短くして、もう一度お試しください。",
  rate_limited: `ご利用は1時間に${RATE_LIMIT_PER_HOUR}回までです。少し時間をおいてから、もう一度お試しください。`,
  server_misconfigured: "サーバーの設定に問題があります。しばらくしてからお試しください。",
  upstream_error: "AIとの通信がうまくいきませんでした。もう一度お試しください。",
  invalid_response: "AIの返答をうまく読み取れませんでした。もう一度お試しください。",
  timeout: "時間がかかりすぎたため中断しました。もう一度お試しください。",
  network: "通信がうまくいきませんでした。電波のよい場所で、もう一度お試しください。",
};

/** 再送しても結果が変わらないエラー(再試行ボタンを出さない) */
export const NON_RETRYABLE: readonly ConsultErrorCode[] = [
  "invalid_request",
  "message_too_long",
  "server_misconfigured",
];

const KNOWN_CODES = Object.keys(ERROR_MESSAGES);

async function readErrorCode(res: Response): Promise<ConsultErrorCode> {
  try {
    const data = (await res.json()) as { error?: unknown };
    if (typeof data.error === "string" && KNOWN_CODES.includes(data.error)) {
      return data.error as ConsultErrorCode;
    }
  } catch {
    /* JSONでない応答(ゲートウェイのエラーなど) */
  }
  return res.status === 504 ? "timeout" : "upstream_error";
}

/** 相談内容を /api/consult に送って、アドバイスを受け取る。失敗時は ConsultError を投げる。 */
export async function requestAdvice(input: ConsultInput): Promise<Advice> {
  let res: Response;
  try {
    res = await fetch("/api/consult", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
  } catch (e) {
    if (e instanceof Error && e.name === "TimeoutError") {
      throw new ConsultError("timeout");
    }
    throw new ConsultError("network");
  }

  if (!res.ok) throw new ConsultError(await readErrorCode(res));

  let data: { advice?: Advice };
  try {
    data = (await res.json()) as { advice?: Advice };
  } catch {
    throw new ConsultError("invalid_response");
  }
  if (!data.advice) throw new ConsultError("invalid_response");
  return data.advice;
}
