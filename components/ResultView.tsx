"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import SafetyNotice from "@/components/SafetyNotice";
import {
  TYPE_GROUPS,
  getSituationLabel,
  type Advice,
  type ConsultInput,
  type SafetyConcern,
  type TypeGroupId,
} from "@/lib/types";

type Props = {
  advice: Advice;
  input: ConsultInput;
  /** 窓口案内が必要か(AIの判断と、キーワードチェックを合わせたもの) */
  safetyConcern: SafetyConcern;
  /** 「もう一度相談する」: 最初からやり直す */
  onReset: () => void;
  /** 「相談内容を直して送り直す」: 入力を残して最後のステップへ戻る */
  onEdit: () => void;
};

// ---------------------------------------------------------------------------
// カード
// ---------------------------------------------------------------------------
type Tone = "white" | "sky" | "blush" | "butter";

const TONE_CLASS: Record<Tone, string> = {
  white: "bg-white ring-1 ring-line",
  sky: "bg-sj/40 ring-1 ring-sj-on/40",
  blush: "bg-blush-wash ring-1 ring-blush/60",
  butter: "bg-sp ring-1 ring-sp-on/60",
};

function Card({
  id,
  title,
  emoji,
  tone = "white",
  aside,
  children,
}: {
  id: string;
  title: string;
  emoji: string;
  tone?: Tone;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`rounded-3xl p-5 ${TONE_CLASS[tone]}`}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={id} className="flex items-center gap-2 text-base font-bold">
          <span aria-hidden>{emoji}</span>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

const GROUP_CHIP: Record<TypeGroupId, string> = {
  nf: "bg-nf",
  nt: "bg-nt",
  sj: "bg-sj",
  sp: "bg-sp",
};

function TypeChip({ type }: { type: string }) {
  const group = TYPE_GROUPS.find((g) =>
    (g.types as readonly string[]).includes(type),
  );
  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-bold tracking-wide ${
        group ? GROUP_CHIP[group.id] : "bg-white ring-1 ring-line"
      }`}
    >
      {type}
    </span>
  );
}

// ---------------------------------------------------------------------------
// コピーボタン
// ---------------------------------------------------------------------------
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // クリップボードAPIが使えない環境向けの代替手段
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }
}

function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function handleCopy() {
    const ok = await copyText(text);
    setStatus(ok ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        className={[
          "h-10 shrink-0 rounded-full px-4 text-sm font-bold transition-colors",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
          status === "copied"
            ? "bg-nf-on text-ink"
            : "bg-white text-ink ring-1 ring-line hover:bg-blush-wash",
        ].join(" ")}
      >
        {status === "copied"
          ? "コピーしました ✓"
          : status === "failed"
            ? "コピーできませんでした"
            : "コピー"}
      </button>
      <span role="status" className="sr-only">
        {status === "copied" ? "コピーしました" : ""}
      </span>
    </>
  );
}

// ---------------------------------------------------------------------------
// 結果画面
// ---------------------------------------------------------------------------
const PRIMARY_BUTTON =
  "h-14 w-full rounded-full bg-blush text-base font-bold text-ink transition-colors hover:bg-blush-deep " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export default function ResultView({
  advice,
  input,
  safetyConcern,
  onReset,
  onEdit,
}: Props) {
  const partnerUnknown = input.partnerType === "unknown";

  return (
    <div className="space-y-5">
      {/* 自傷や深刻な被害がうかがえるときは、アドバイスより先に窓口を案内する */}
      <SafetyNotice concern={safetyConcern} />

      {/* 決めつけを避けるための注意書き(常に最初に見える位置に置く) */}
      <p className="rounded-2xl bg-sp px-4 py-3 text-sm font-medium leading-relaxed">
        タイプはあくまで傾向です。個人差があります
      </p>

      <ul className="flex flex-wrap items-center gap-2 text-sm" aria-label="入力した内容">
        <li className="flex items-center gap-1.5">
          あなた <TypeChip type={input.myType} />
        </li>
        <li className="flex items-center gap-1.5">
          お相手{" "}
          {partnerUnknown ? (
            <span className="rounded-full bg-white px-3 py-1 ring-1 ring-line">
              わからない
            </span>
          ) : (
            <TypeChip type={input.partnerType} />
          )}
        </li>
        <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">
          {getSituationLabel(input.situation)}
        </li>
      </ul>

      {/* 1. 相手の傾向 */}
      <Card
        id="card-partner"
        emoji="👀"
        title={partnerUnknown ? "相手を知るヒント" : "相手の傾向"}
      >
        <p className="leading-8">{advice.partnerTendency}</p>
      </Card>

      {/* 2. 二人の組み合わせで起きやすいこと */}
      <Card
        id="card-combination"
        emoji="🤝"
        title="二人の組み合わせで起きやすいこと"
        tone="sky"
      >
        <p className="leading-8">{advice.combination}</p>
      </Card>

      {/* 3. おすすめの伝え方・距離の縮め方 */}
      <Card
        id="card-approach"
        emoji="🌱"
        title="おすすめの伝え方・距離の縮め方"
      >
        <ul className="space-y-3">
          {advice.approach.map((item, i) => (
            <li key={i} className="flex gap-3 leading-7">
              <span
                aria-hidden
                className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-nf-on text-xs font-bold"
              >
                ✓
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* 4. 避けたほうがいいこと */}
      <Card id="card-avoid" emoji="⚠️" title="避けたほうがいいこと" tone="blush">
        <ul className="space-y-3">
          {advice.avoid.map((item, i) => (
            <li key={i} className="flex gap-3 leading-7">
              <span
                aria-hidden
                className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blush-deep text-xs font-bold"
              >
                !
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* 5. 送るメッセージ例(コピーボタン付き) */}
      <Card id="card-messages" emoji="💌" title="送るメッセージ例">
        <ul className="space-y-5">
          {advice.messages.map((text, i) => (
            <li key={i}>
              <p className="mb-2 text-sm font-bold text-ink-soft">
                パターン{i + 1}
              </p>
              <p className="rounded-3xl rounded-bl-md bg-blush-wash px-5 py-4 leading-8">
                {text}
              </p>
              <div className="mt-2 flex justify-end">
                <CopyButton text={text} />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {/* 6. 今日の一歩 */}
      <Card id="card-next" emoji="👣" title="今日の一歩" tone="butter">
        <p className="text-base font-medium leading-8">{advice.todayStep}</p>
      </Card>

      <details className="rounded-2xl bg-white ring-1 ring-line">
        <summary className="cursor-pointer rounded-2xl px-4 py-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink">
          送った相談内容を見る
        </summary>
        <p className="whitespace-pre-wrap break-words px-4 pb-4 text-sm leading-7 text-ink-soft">
          {input.message}
        </p>
      </details>

      <div className="space-y-2 pt-3">
        <button type="button" onClick={onReset} className={PRIMARY_BUTTON}>
          もう一度相談する
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="h-12 w-full rounded-full text-sm font-medium text-ink-soft underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          相談内容を直して送り直す
        </button>
      </div>
    </div>
  );
}
