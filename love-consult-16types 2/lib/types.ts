// 16タイプをグループごとに並べる(1行=1グループ、4列グリッドでそのまま色分けされる)
export const TYPE_GROUPS = [
  { id: "nf", types: ["INFJ", "INFP", "ENFJ", "ENFP"] },
  { id: "nt", types: ["INTJ", "INTP", "ENTJ", "ENTP"] },
  { id: "sj", types: ["ISTJ", "ISFJ", "ESTJ", "ESFJ"] },
  { id: "sp", types: ["ISTP", "ISFP", "ESTP", "ESFP"] },
] as const;

export type TypeGroupId = (typeof TYPE_GROUPS)[number]["id"];
export type TypeCode = (typeof TYPE_GROUPS)[number]["types"][number];
export type PartnerType = TypeCode | "unknown";

export const SITUATIONS = [
  { id: "crush", label: "片思い", emoji: "💭" },
  { id: "interested", label: "気になる人がいる", emoji: "✨" },
  { id: "dating", label: "交際中", emoji: "💞" },
  { id: "fighting", label: "ケンカ中", emoji: "⛈️" },
  { id: "reunion", label: "復縁したい", emoji: "🌱" },
] as const;

export type Situation = (typeof SITUATIONS)[number]["id"];

export const MAX_MESSAGE_LENGTH = 500;

export type ConsultInput = {
  myType: TypeCode;
  partnerType: PartnerType;
  situation: Situation;
  message: string;
};

export type Advice = {
  /** 気持ちの受け止め */
  summary: string;
  /** タイプから見えるヒント */
  myTendency: string;
  partnerTendency: string;
  /** 今日からできること */
  actions: { title: string; body: string }[];
  /** 伝え方の例 */
  sampleMessage: string;
  closing: string;
};

/** /api/consult が返すエラーの種類(クライアントとサーバーで共有) */
export type ConsultErrorCode =
  | "invalid_request" // 入力の形式が正しくない
  | "message_too_long" // 相談内容が上限を超えている
  | "rate_limited" // 短時間に送りすぎ
  | "server_misconfigured" // APIキー未設定など、サーバー側の設定不備
  | "upstream_error" // Anthropic API との通信に失敗
  | "invalid_response" // AIの返答がJSONとして読み取れない
  | "timeout" // 時間切れ
  | "network"; // 端末側の通信エラー

export function getSituationLabel(id: Situation): string {
  return SITUATIONS.find((s) => s.id === id)?.label ?? id;
}
