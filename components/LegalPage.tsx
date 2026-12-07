import Link from "next/link";
import type { ReactNode } from "react";
import { EFFECTIVE_DATE, SITE_NAME } from "@/lib/siteInfo";

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="space-y-3 text-[15px] leading-8">{children}</div>
    </section>
  );
}

export default function LegalPage({
  title,
  other,
  children,
}: {
  title: string;
  /** もう一方の規約ページへのリンク */
  other: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-2xl px-5 pb-16 pt-6">
      <Link
        href="/"
        className="inline-block rounded text-sm font-medium text-ink-soft underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        ← {SITE_NAME}に戻る
      </Link>

      <h1 className="mt-6 text-2xl font-bold leading-snug">{title}</h1>
      <p className="mt-2 text-sm text-ink-soft">制定日: {EFFECTIVE_DATE}</p>

      <div className="mt-8 space-y-9">{children}</div>

      <p className="mt-12 border-t border-line pt-6 text-sm">
        <Link
          href={other.href}
          className="rounded underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {other.label}
        </Link>
      </p>
    </div>
  );
}
