import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#0E1116", 2: "#39424E", 3: "#697384", 4: "#98A1AF" },
        paper: "#FFFFFF",
        board: "#EFF1F4",
        rail: { DEFAULT: "#14181F", hi: "#1D232D", line: "#2A323E" },
        rule: { DEFAULT: "#DDE1E7", strong: "#C2C9D3" },
        ledger: "#F2F7F2",
        ai: { DEFAULT: "#6E56CF", soft: "#F2EEFF", line: "#C7B9F4", deep: "#4B3494" },
        ok: { DEFAULT: "#0E7A50", soft: "#E6F4ED", line: "#9AD3B8" },
        attn: { DEFAULT: "#A15C00", soft: "#FDF1DF", line: "#EBC489" },
        stop: { DEFAULT: "#B42318", soft: "#FDECEA", line: "#F0B4AE" },
        lock: { DEFAULT: "#6F7A8B", soft: "#EFF1F5", line: "#CFD5DE" },
      },
      fontFamily: {
        display: ['"Archivo"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
        micro: ["0.625rem", { lineHeight: "0.875rem", letterSpacing: "0.08em" }],
      },
      boxShadow: {
        card: "0 1px 2px rgba(14,17,22,.05), 0 1px 0 rgba(14,17,22,.03)",
        pop: "0 12px 32px -8px rgba(14,17,22,.22), 0 0 0 1px rgba(14,17,22,.06)",
        drawer: "-24px 0 48px -24px rgba(14,17,22,.28)",
        aiglow: "0 0 0 1px #C7B9F4, 0 0 0 4px rgba(110,86,207,.13)",
        focus: "0 0 0 2px #FFFFFF, 0 0 0 4px #6E56CF",
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        dashflow: { to: { strokeDashoffset: "-16" } },
      },
      animation: { shimmer: "shimmer 1.4s infinite", dashflow: "dashflow .6s linear infinite" },
    },
  },
  plugins: [],
};
export default config;
