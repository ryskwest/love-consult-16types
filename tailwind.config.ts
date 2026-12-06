import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  future: {
    // タッチ端末で hover が残り続けないようにする
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-maru)", "Hiragino Maru Gothic ProN", "sans-serif"],
      },
      colors: {
        paper: "#FDF7FA",
        ink: { DEFAULT: "#4A3F55", soft: "#6E627B" },
        line: "#EADFEA",
        blush: { DEFAULT: "#F6B8CF", deep: "#EC8FB3", wash: "#FDE6EF" },
        // 16タイプを4つのグループで色分け(idle=未選択 / on=選択中)
        nf: { DEFAULT: "#DDF3E8", on: "#A9E0C4" },
        nt: { DEFAULT: "#E6E0FA", on: "#C3B6F2" },
        sj: { DEFAULT: "#DCEBFA", on: "#A8CFF3" },
        sp: { DEFAULT: "#FDF0CC", on: "#F8DD8C" },
      },
    },
  },
  plugins: [],
};

export default config;
