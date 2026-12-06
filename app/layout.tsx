import type { Metadata, Viewport } from "next";
import { Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";

const maru = Zen_Maru_Gothic({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-maru",
  display: "swap",
});

export const metadata: Metadata = {
  title: "16タイプ恋愛相談",
  description:
    "自分と好きな人の16タイプをヒントに、恋の悩みを整理するための相談サイトです。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FDF7FA",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className={maru.variable}>
      <body>{children}</body>
    </html>
  );
}
