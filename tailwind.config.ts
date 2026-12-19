import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "Noto Sans Bengali",
          "Hind Siliguri",
          "Noto Sans Devanagari",
          "Segoe UI",
          "sans-serif",
        ],
        serif: ['"Instrument Serif"', "Georgia", "serif"],
      },
      colors: {
        agro: {
          50: "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
        },
        earth: {
          50: "#fdfbf7",
          100: "#f7f1e6",
          200: "#ede2cb",
          300: "#dfcba7",
          500: "#b89052",
          700: "#7c5a2c",
          900: "#453119",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
