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

/** 1つのIPが1時間に相談できる回数(サーバーのレート制限・エラー文言・利用規約で共通に使う) */
export const RATE_LIMIT_PER_HOUR = 5;

export type ConsultInput = {
  myType: TypeCode;
  partnerType: PartnerType;
  situation: Situation;
  message: string;
};

/** 相談内容に自傷・深刻な被害がうかがえるか(結果画面の冒頭に窓口案内を出す判断に使う) */
export type SafetyConcern = "none" | "self_harm" | "abuse" | "both";

export type Advice = {
  /** 窓口案内が必要かどうか(AIの判断) */
  safetyConcern: SafetyConcern;
  /** 1. 相手の傾向(2〜3文)。相手が「わからない」のときは相手を知るヒント */
  partnerTendency: string;
  /** 2. 二人の組み合わせで起きやすいこと */
  combination: string;
  /** 3. おすすめの伝え方・距離の縮め方(3つ) */
  approach: string[];
  /** 4. 避けたほうがいいこと(2〜3つ) */
  avoid: string[];
  /** 5. 送るメッセージ例(2パターン) */
  messages: string[];
  /** 6. 今日の一歩(小さな行動を1つ) */
  todayStep: string;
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
