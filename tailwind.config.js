/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        sunken: "rgb(var(--sunken) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        dim: "rgb(var(--dim) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        "accent-ink": "rgb(var(--accent-ink) / <alpha-value>)",
        good: "rgb(var(--good) / <alpha-value>)",
        warn: "rgb(var(--warn) / <alpha-value>)",
        bad: "rgb(var(--bad) / <alpha-value>)",
      },
      fontFamily: {
        display: ['"Instrument Serif"', "Georgia", "serif"],
        sans: ['"Inter Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      transitionTimingFunction: { out: "cubic-bezier(0.22, 1, 0.36, 1)" },
      keyframes: {
        "fade-up": { from: { opacity: 0, transform: "translateY(10px)" }, to: { opacity: 1, transform: "none" } },
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        "scale-in": { from: { opacity: 0, transform: "scale(0.96) translateY(6px)" }, to: { opacity: 1, transform: "none" } },
        "sheet-in": { from: { transform: "translateY(24px)", opacity: 0 }, to: { transform: "none", opacity: 1 } },
        "toast-in": { from: { opacity: 0, transform: "translateY(12px) scale(0.96)" }, to: { opacity: 1, transform: "none" } },
        pop: { "0%": { transform: "scale(0.5)", opacity: 0 }, "60%": { transform: "scale(1.15)" }, "100%": { transform: "scale(1)", opacity: 1 } },
        caret: { "0%,100%": { opacity: 1 }, "50%": { opacity: 0 } },
        draw: { from: { strokeDashoffset: 24 }, to: { strokeDashoffset: 0 } },
      },
      animation: {
        "fade-up": "fade-up 0.6s var(--ease) both",
        "fade-in": "fade-in 0.4s ease-out both",
        "scale-in": "scale-in 0.22s var(--ease) both",
        "sheet-in": "sheet-in 0.3s var(--ease) both",
        "toast-in": "toast-in 0.3s var(--ease) both",
        pop: "pop 0.35s var(--ease) both",
        caret: "caret 1s step-end infinite",
        draw: "draw 0.35s ease-out 0.05s both",
      },
    },
  },
  plugins: [],
};
