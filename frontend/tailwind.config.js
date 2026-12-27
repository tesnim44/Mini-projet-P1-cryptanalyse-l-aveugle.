/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FFFFFF",
        surface: "#F7F7F7",
        subtle: "#F0F0F0",
        ink: "#171717",
        secondary: "#777777",
        muted: "#A0A0A0",
        line: "#E7E7E7",
        pink: {
          DEFAULT: "#FF2D8D",
          hover: "#E91E78",
          soft: "#FFF0F6",
        },
        ok: "#198754",
        warn: "#D97706",
        err: "#DC3545",
      },
      fontFamily: {
        display: ['"Space Grotesk"', "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      letterSpacing: {
        editorial: "-0.045em",
        micro: "0.14em",
      },
    },
  },
  plugins: [],
};
