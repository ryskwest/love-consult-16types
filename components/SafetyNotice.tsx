import {
  ABUSE_HOTLINES,
  EMERGENCY_TEXT,
  SELF_HARM_HOTLINES,
  telHref,
  type Hotline,
} from "@/lib/hotlines";
import { includesAbuse, includesSelfHarm } from "@/lib/safety";
import type { SafetyConcern } from "@/lib/types";

function HotlineList({ title, items }: { title: string; items: Hotline[] }) {
  return (
    <div>
      <h3 className="text-sm font-bold text-ink-soft">{title}</h3>
      <ul className="mt-2 space-y-2">
        {items.map((h) => (
          <li key={h.number}>
            <a
              href={telHref(h.number)}
              className="block rounded-2xl bg-white px-4 py-3 ring-1 ring-line transition-colors hover:bg-blush-wash focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span className="block text-sm leading-6">{h.name}</span>
              <span className="block text-lg font-bold tracking-wide">
                {h.number}
              </span>
              {h.note && (
                <span className="block text-xs leading-5 text-ink-soft">
                  {h.note}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 自傷や深刻な被害がうかがえるときに、アドバイスより先に出す相談窓口の案内 */
export default function SafetyNotice({ concern }: { concern: SafetyConcern }) {
  if (concern === "none") return null;

  const self = includesSelfHarm(concern);
  const abuse = includesAbuse(concern);

  const title =
    self && abuse
      ? "あなたの安全と気持ちを、いちばん大切にしてください"
      : self
        ? "つらい気持ちを、ひとりで抱えこまないでください"
        : "あなたの安全がいちばん大切です";

  return (
    <section
      aria-labelledby="safety-heading"
      className="space-y-4 rounded-3xl bg-blush-wash p-5 ring-2 ring-blush-deep"
    >
      <div className="space-y-2">
        <h2 id="safety-heading" className="text-lg font-bold leading-snug">
          {title}
        </h2>
        <p className="leading-7">
          相談内容から、とてもつらい状況にあるかもしれないと感じました。このあとのアドバイスの前に、話を聞いてくれる窓口をお知らせします。電話をかけるのが難しいときは、身近な信頼できる人に話すだけでも構いません。
        </p>
      </div>

      {self && (
        <HotlineList
          title="気持ちがつらいとき"
          items={SELF_HARM_HOTLINES}
        />
      )}
      {abuse && (
        <HotlineList
          title="暴力・つきまとい・被害にあったとき"
          items={ABUSE_HOTLINES}
        />
      )}

      <p className="text-sm font-medium leading-6">{EMERGENCY_TEXT}</p>
      <p className="text-xs leading-5 text-ink-soft">
        このサイトのアドバイスは、専門的な支援の代わりにはなりません。
      </p>
    </section>
  );
}
