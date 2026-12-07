import type { SafetyConcern } from "./types";

// 相談文のキーワードによる簡易チェック(ブラウザ内だけで行い、どこにも送らない・保存しない)。
// AIの判断(Advice.safetyConcern)の取りこぼしを補うためのもので、完全ではない。
// 「DVD」を拾わないよう、DV は直後が D の場合を除く。
const SELF_HARM_PATTERNS: RegExp[] = [
  /死にたい/,
  /死んでしまいたい/,
  /死のうと/,
  /自殺/,
  /自傷/,
  /リスカ|リストカット/,
  /消えたい/,
  /いなくなりたい/,
  /生きていたくない/,
  /生きるのがつらい/,
];

const ABUSE_PATTERNS: RegExp[] = [
  /DV(?!D)/i,
  /暴力/,
  /殴られ|蹴られ|叩かれ/,
  /首を絞め/,
  /脅され|脅迫/,
  /監禁/,
  /ストーカー/,
  /つきまと|付きまと/,
  /虐待/,
  /レイプ|性暴力|性被害/,
  /襲われ/,
];

export function detectSafetyConcern(text: string): SafetyConcern {
  // 全角の「ＤＶ」なども半角にそろえてから調べる
  const normalized = text.normalize("NFKC");
  const self = SELF_HARM_PATTERNS.some((p) => p.test(normalized));
  const abuse = ABUSE_PATTERNS.some((p) => p.test(normalized));
  return self && abuse ? "both" : self ? "self_harm" : abuse ? "abuse" : "none";
}

export function includesSelfHarm(c: SafetyConcern): boolean {
  return c === "self_harm" || c === "both";
}

export function includesAbuse(c: SafetyConcern): boolean {
  return c === "abuse" || c === "both";
}

/** AIの判断とキーワードチェックの結果を合わせる(どちらかが検知したら案内する) */
export function mergeConcerns(
  a: SafetyConcern | undefined,
  b: SafetyConcern | undefined,
): SafetyConcern {
  const self = includesSelfHarm(a ?? "none") || includesSelfHarm(b ?? "none");
  const abuse = includesAbuse(a ?? "none") || includesAbuse(b ?? "none");
  return self && abuse ? "both" : self ? "self_harm" : abuse ? "abuse" : "none";
}
