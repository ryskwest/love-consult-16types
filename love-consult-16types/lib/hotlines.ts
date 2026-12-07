/**
 * 相談窓口の一覧。
 * ※ 電話番号・受付時間は変わることがあります。公開前と、定期的に、各窓口の公式サイトで
 *   最新の情報かどうかを確認してください。
 */
export type Hotline = {
  name: string;
  number: string;
  note?: string;
};

/** 自傷・自殺の気持ちがうかがえるとき */
export const SELF_HARM_HOTLINES: Hotline[] = [
  { name: "よりそいホットライン", number: "0120-279-338", note: "24時間・無料" },
  { name: "#いのちSOS", number: "0120-061-338", note: "無料" },
];

/** 暴力・つきまとい・性的な被害など、深刻な被害がうかがえるとき */
export const ABUSE_HOTLINES: Hotline[] = [
  { name: "DV相談ナビ", number: "#8008", note: "最寄りの相談窓口につながります" },
  { name: "DV相談+(プラス)", number: "0120-279-889", note: "24時間・無料" },
  {
    name: "性犯罪・性暴力被害者のためのワンストップ支援センター",
    number: "#8891",
    note: "最寄りの支援センターにつながります",
  },
  { name: "警察相談専用電話(つきまとい・ストーカー等)", number: "#9110" },
];

export const EMERGENCY_TEXT =
  "身の危険が迫っているときは、迷わず110(警察)に、けがや急病のときは119(救急)に連絡してください。";

/** tel: リンク用。「#」はそのままだとURLの区切りになるので %23 に直す */
export function telHref(number: string): string {
  return `tel:${number.replace(/#/g, "%23")}`;
}
