"use client";

import { useEffect, useRef, useState } from "react";
import ResultView from "@/components/ResultView";
import SafetyNotice from "@/components/SafetyNotice";
import TypeGrid from "@/components/TypeGrid";
import {
  ConsultError,
  ERROR_MESSAGES,
  NON_RETRYABLE,
  requestAdvice,
} from "@/lib/consult";
import { detectSafetyConcern, mergeConcerns } from "@/lib/safety";
import {
  MAX_MESSAGE_LENGTH,
  SITUATIONS,
  type Advice,
  type ConsultErrorCode,
  type ConsultInput,
  type PartnerType,
  type Situation,
  type TypeCode,
} from "@/lib/types";

type View = "input" | "loading" | "result" | "error";

const STEP_COUNT = 4;

const STEP_HEADINGS = [
  "あなたの16タイプは?",
  "お相手の16タイプは?",
  "今の状況は?",
  "相談したいことを書いてください",
] as const;

const PRIMARY_BUTTON =
  "h-14 flex-1 rounded-full bg-blush text-base font-bold text-ink transition-colors " +
  "hover:bg-blush-deep disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-blush " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const SECONDARY_BUTTON =
  "h-14 rounded-full bg-white px-6 text-base font-medium text-ink ring-1 ring-line transition-colors " +
  "hover:bg-blush-wash " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export default function ConsultationFlow() {
  const [view, setView] = useState<View>("input");
  const [step, setStep] = useState(0);

  const [myType, setMyType] = useState<TypeCode | null>(null);
  const [partnerType, setPartnerType] = useState<PartnerType | null>(null);
  const [situation, setSituation] = useState<Situation | null>(null);
  const [message, setMessage] = useState("");

  const [advice, setAdvice] = useState<Advice | null>(null);
  const [errorCode, setErrorCode] = useState<ConsultErrorCode>("network");

  const headingRef = useRef<HTMLHeadingElement>(null);
  const isFirstRender = useRef(true);

  // 画面が切り替わったら先頭へ戻し、見出しにフォーカスを移す(スクリーンリーダー対応)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    headingRef.current?.focus();
  }, [view, step]);

  const canProceed =
    (step === 0 && myType !== null) ||
    (step === 1 && partnerType !== null) ||
    (step === 2 && situation !== null) ||
    (step === 3 && message.trim().length > 0);

  // 相談文のキーワードチェック(ブラウザ内だけで行う)。AIの判断と合わせて窓口案内に使う
  const keywordConcern = detectSafetyConcern(message);
  const hasNav = view === "input" || view === "error";

  const input: ConsultInput | null =
    myType && partnerType && situation
      ? { myType, partnerType, situation, message: message.trim() }
      : null;

  async function submit() {
    if (!input) return;
    setView("loading");
    try {
      const result = await requestAdvice(input);
      setAdvice(result);
      setView("result");
    } catch (e) {
      setErrorCode(e instanceof ConsultError ? e.code : "network");
      setView("error");
    }
  }

  function handleNext() {
    if (!canProceed) return;
    if (step < STEP_COUNT - 1) {
      setStep(step + 1);
    } else {
      void submit();
    }
  }

  function handleBack() {
    if (step > 0) setStep(step - 1);
  }

  function resetAll() {
    setMyType(null);
    setPartnerType(null);
    setSituation(null);
    setMessage("");
    setAdvice(null);
    setStep(0);
    setView("input");
  }

  function editMessage() {
    setStep(3);
    setView("input");
  }

  const heading =
    view === "input"
      ? STEP_HEADINGS[step]
      : view === "loading"
        ? "アドバイスを考えています"
        : view === "result"
          ? "あなたへのアドバイス"
          : "うまく送信できませんでした";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5">
      <header className="pb-5 pt-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-ink-soft">16タイプ恋愛相談</p>
          {view === "input" && (
            <p className="text-sm text-ink-soft">
              {step + 1} / {STEP_COUNT}
            </p>
          )}
        </div>
        {view === "input" && (
          <ol aria-label="進行状況" className="mt-3 flex gap-1.5">
            {Array.from({ length: STEP_COUNT }, (_, i) => (
              <li
                key={i}
                aria-current={i === step ? "step" : undefined}
                className={`h-1.5 flex-1 rounded-full ${
                  i <= step ? "bg-blush-deep" : "bg-line"
                }`}
              />
            ))}
          </ol>
        )}
      </header>

      <main className="flex-1">
        <h1
          id="screen-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold leading-snug"
        >
          {heading}
        </h1>

        {view === "input" && step > 0 && myType && (
          <ul className="mt-3 flex flex-wrap gap-2 text-sm" aria-label="選んだ内容">
            <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">
              あなた {myType}
            </li>
            {step > 1 && partnerType && (
              <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">
                お相手 {partnerType === "unknown" ? "わからない" : partnerType}
              </li>
            )}
            {step > 2 && situation && (
              <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">
                {SITUATIONS.find((s) => s.id === situation)?.label}
              </li>
            )}
          </ul>
        )}

        <div className="mt-6">
          {view === "input" && step === 0 && (
            <>
              <p className="mb-5 leading-7 text-ink-soft">
                自分と好きな人のタイプをヒントに、恋の悩みを整理します。まずはあなたのタイプを選んでください。
              </p>
              <TypeGrid
                value={myType}
                onChange={setMyType}
                labelledBy="screen-heading"
              />
            </>
          )}

          {view === "input" && step === 1 && (
            <div className="space-y-3">
              <TypeGrid
                value={partnerType === "unknown" ? null : partnerType}
                onChange={setPartnerType}
                labelledBy="screen-heading"
              />
              <button
                type="button"
                aria-pressed={partnerType === "unknown"}
                onClick={() => setPartnerType("unknown")}
                className={[
                  "h-14 w-full rounded-2xl text-[15px] font-bold transition-colors",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                  partnerType === "unknown"
                    ? "bg-blush-wash ring-2 ring-ink"
                    : "border-2 border-dashed border-line bg-white hover:bg-blush-wash",
                ].join(" ")}
              >
                わからない
              </button>
            </div>
          )}

          {view === "input" && step === 2 && (
            <div
              role="group"
              aria-labelledby="screen-heading"
              className="space-y-3"
            >
              {SITUATIONS.map((s) => {
                const selected = situation === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSituation(s.id)}
                    className={[
                      "flex h-16 w-full items-center gap-3 rounded-2xl px-5 text-left text-base font-bold transition-colors",
                      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                      selected
                        ? "bg-blush-wash ring-2 ring-ink"
                        : "bg-white ring-1 ring-line hover:bg-blush-wash",
                    ].join(" ")}
                  >
                    <span aria-hidden className="text-xl">
                      {s.emoji}
                    </span>
                    {s.label}
                  </button>
                );
              })}
            </div>
          )}

          {view === "input" && step === 3 && (
            <div>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                // 文字数の上限(UTF-16 の長さで数える。カウンターも同じ数え方)
                maxLength={MAX_MESSAGE_LENGTH}
                rows={9}
                aria-labelledby="screen-heading"
                aria-describedby="message-count message-hint"
                placeholder="例:最近、返信が遅くなった気がして不安です。どう接したらいいでしょうか?"
                className="w-full resize-none rounded-3xl border border-line bg-white p-4 text-base leading-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              />
              <div className="mt-2 flex items-start justify-between gap-3">
                <p id="message-hint" className="text-xs leading-5 text-ink-soft">
                  名前などの個人情報は書かなくても大丈夫です。
                </p>
                <p
                  id="message-count"
                  className={`shrink-0 text-sm tabular-nums ${
                    message.length >= MAX_MESSAGE_LENGTH - 20
                      ? "font-bold text-ink"
                      : "text-ink-soft"
                  }`}
                >
                  {message.length} / {MAX_MESSAGE_LENGTH}
                </p>
              </div>
              <p className="mt-4 text-xs leading-5 text-ink-soft">
                相談内容はAI(Anthropic社のAPI)に送られますが、このサイトには保存されません。「相談する」を押すと、
                <a
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  利用規約
                </a>
                と
                <a
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  プライバシーポリシー
                </a>
                に同意したものとみなします。
              </p>
            </div>
          )}

          {view === "loading" && (
            <div
              role="status"
              className="flex flex-col items-center gap-5 py-16 text-ink-soft"
            >
              <div aria-hidden className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-3 w-3 rounded-full bg-blush-deep motion-safe:animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
              <p>少しだけお待ちください</p>
            </div>
          )}

          {view === "result" && advice && input && (
            <ResultView
              advice={advice}
              input={input}
              safetyConcern={mergeConcerns(advice.safetyConcern, keywordConcern)}
              onReset={resetAll}
              onEdit={editMessage}
            />
          )}

          {view === "error" && (
            <div className="space-y-5">
              {/* 通信に失敗しても、つらい状況がうかがえるときは窓口を案内する */}
              <SafetyNotice concern={keywordConcern} />
              <div className="space-y-3 leading-7 text-ink-soft">
                <p>{ERROR_MESSAGES[errorCode]}</p>
                <p className="text-sm">入力した内容は残っています。</p>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer
        className={
          hasNav
            ? "pb-36 pt-10 text-center"
            : "pb-[max(2rem,env(safe-area-inset-bottom))] pt-10 text-center"
        }
      >
        {/* 入力途中の内容が消えないよう、別タブで開く */}
        <p className="text-xs text-ink-soft">
          <a
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            利用規約
          </a>
          <span aria-hidden className="mx-2">
            ・
          </span>
          <a
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            プライバシーポリシー
          </a>
        </p>
      </footer>

      {hasNav && (
      <nav
        aria-label="操作"
        className="fixed inset-x-0 bottom-0 border-t border-line bg-paper"
      >
        <div className="mx-auto flex max-w-md gap-3 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          {view === "input" && (
            <>
              {step > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className={SECONDARY_BUTTON}
                >
                  戻る
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                disabled={!canProceed}
                className={PRIMARY_BUTTON}
              >
                {step === STEP_COUNT - 1 ? "相談する" : "次へ"}
              </button>
            </>
          )}

          {view === "error" && (
            <>
              {NON_RETRYABLE.includes(errorCode) ? (
                <button
                  type="button"
                  onClick={editMessage}
                  className={PRIMARY_BUTTON}
                >
                  内容を直す
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={editMessage}
                    className={SECONDARY_BUTTON}
                  >
                    内容を直す
                  </button>
                  <button
                    type="button"
                    onClick={() => void submit()}
                    className={PRIMARY_BUTTON}
                  >
                    もう一度送る
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </nav>
      )}
    </div>
  );
}
