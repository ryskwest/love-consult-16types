import {
  getSituationLabel,
  type Advice,
  type ConsultInput,
} from "@/lib/types";

type Props = {
  advice: Advice;
  input: ConsultInput;
};

export default function ResultView({ advice, input }: Props) {
  const partnerLabel =
    input.partnerType === "unknown" ? "わからない" : input.partnerType;

  return (
    <div className="space-y-8">
      {/* 決めつけを避けるための注意書き(常に最初に見える位置に置く) */}
      <p className="rounded-2xl bg-sp px-4 py-3 text-sm font-medium leading-relaxed">
        タイプはあくまで傾向です。個人差があります
      </p>

      <ul className="flex flex-wrap gap-2 text-sm" aria-label="入力した内容">
        <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">
          あなた {input.myType}
        </li>
        <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">
          お相手 {partnerLabel}
        </li>
        <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">
          {getSituationLabel(input.situation)}
        </li>
      </ul>

      <p className="text-base leading-8">{advice.summary}</p>

      <section aria-labelledby="hint-heading" className="space-y-3">
        <h2 id="hint-heading" className="text-lg font-bold">
          タイプから見えるヒント
        </h2>
        <div className="space-y-3 rounded-3xl bg-white p-5 ring-1 ring-line">
          <div>
            <p className="text-sm font-bold text-ink-soft">あなた</p>
            <p className="mt-1 leading-7">{advice.myTendency}</p>
          </div>
          <div className="border-t border-line pt-3">
            <p className="text-sm font-bold text-ink-soft">お相手</p>
            <p className="mt-1 leading-7">{advice.partnerTendency}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="action-heading" className="space-y-3">
        <h2 id="action-heading" className="text-lg font-bold">
          今日からできること
        </h2>
        <ul className="space-y-4">
          {advice.actions.map((action) => (
            <li key={action.title} className="flex gap-3">
              <span
                aria-hidden
                className="mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full bg-blush-deep"
              />
              <div>
                <p className="font-bold">{action.title}</p>
                <p className="mt-1 leading-7 text-ink-soft">{action.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="message-heading" className="space-y-3">
        <h2 id="message-heading" className="text-lg font-bold">
          伝え方の例
        </h2>
        <p className="rounded-3xl rounded-bl-md bg-blush-wash px-5 py-4 leading-8">
          {advice.sampleMessage}
        </p>
      </section>

      <p className="leading-8">{advice.closing}</p>

      <details className="rounded-2xl bg-white ring-1 ring-line">
        <summary className="cursor-pointer rounded-2xl px-4 py-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink">
          送った相談内容を見る
        </summary>
        <p className="whitespace-pre-wrap break-words px-4 pb-4 text-sm leading-7 text-ink-soft">
          {input.message}
        </p>
      </details>

      {advice.isDummy && (
        <p className="text-xs leading-6 text-ink-soft">
          ※ 今表示している内容はダミーです(AIにはまだ接続していません)。
        </p>
      )}
    </div>
  );
}
