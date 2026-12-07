/**
 * サイトの基本情報。公開前に【】の部分を必ず書き換えること。
 * 利用規約・プライバシーポリシーのページに、そのまま表示される。
 */
export const SITE_NAME = "16タイプ恋愛相談";

export const OPERATOR_NAME = "【運営者名を記入】";
export const CONTACT = "【連絡先メールアドレスなどを記入】";
export const EFFECTIVE_DATE = "【制定日を記入(例: 2026年12月8日)】";

/** OGP画像などの絶対URLの基準。Netlifyでは環境変数 URL(サイトのURL)が自動で入る。 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.URL ||
  "http://localhost:3000";
