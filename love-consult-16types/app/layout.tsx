import type { Metadata, Viewport } from "next";
import { Zen_Maru_Gothic } from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/siteInfo";
import "./globals.css";

const maru = Zen_Maru_Gothic({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-maru",
  display: "swap",
});

const DESCRIPTION =
  "自分と好きな人の16タイプをヒントに、恋の悩みをやさしく整理する相談サイトです。";
const OG_IMAGE = {
  url: "/og-image.png", // public/og-image.png(metadataBase で絶対URLになる)
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} - 自分と好きな人のタイプをヒントに、恋の悩みをやさしく整理します`,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | 自分と好きな人のタイプで恋の悩みを整理`,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: SITE_NAME,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE.url],
  },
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
