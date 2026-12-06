/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    borderRadius: {
      none: "0",
      sm: "2px",
      DEFAULT: "2px",
      md: "3px",
      full: "9999px",
    },
    extend: {
      colors: {
        bg: "var(--p-bg)",
        surface: "var(--p-surface)",
        card: "var(--card)",
        ink: "var(--p-ink)",
        text: "var(--text)",
        muted: "var(--p-muted)",
        line: "var(--line)",
        accent: "var(--p-accent)",
        "accent-ink": "var(--p-accent-ink)",
        inv: "var(--p-inv-bg)",
        "inv-surface": "var(--p-inv-surface)",
        "inv-ink": "var(--p-inv-ink)",
        "inv-muted": "var(--p-inv-muted)",
        credit: "var(--credit)",
        "credit-bg": "var(--credit-bg)",
        danger: "var(--danger)",
        "danger-bg": "var(--danger-bg)",
        pending: "var(--pending)",
        "pending-bg": "var(--pending-bg)",
      },
      fontFamily: {
        sans: ["var(--font-text)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
    },
  },
  plugins: [],
}
