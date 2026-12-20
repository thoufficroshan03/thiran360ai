/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Anton", "Impact", "system-ui", "sans-serif"],
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "rgb(26 18 51 / <alpha-value>)",
        bg: "rgb(var(--bg-rgb) / <alpha-value>)",
        accent: "rgb(var(--accent-rgb) / <alpha-value>)",
        accent2: "rgb(var(--accent2-rgb) / <alpha-value>)",
      },
      keyframes: {
        scrollcue: { "0%": { transform: "translateY(-100%)" }, "100%": { transform: "translateY(250%)" } },
      },
      animation: { scrollcue: "scrollcue 1.8s cubic-bezier(.76,0,.24,1) infinite" },
    },
  },
  plugins: [],
};
