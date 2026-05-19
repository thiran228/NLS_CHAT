import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./modules/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'DM Sans'", "sans-serif"],
        serif: ["'DM Serif Display'", "serif"],
      },
      colors: {
        nls: {
          bg:         "#F0EDE8",
          bg2:        "#FAFAF8",
          card:       "#F5F2ED",
          dark:       "#1C1917",
          mid:        "#6B6661",
          light:      "#A09A95",
          rose:       "#C4897A",
          "rose-deep":"#A0362A",
          "rose-light":"#F2E0DB",
          "rose-border":"#E8C4BB",
          error:      "#C4540A",
          "error-bg": "#FEF0EA",
          "error-border":"#F5C5A8",
          sidebar:    "#E8E4DF",
          topbar:     "#2A2826",
          purple:     "#5B5BD6",
        },
      },
      borderRadius: {
        nls:    "14px",
        "nls-lg":"20px",
        "nls-xl":"28px",
      },
      boxShadow: {
        nls:    "0 2px 16px rgba(0,0,0,0.08)",
        "nls-lg":"0 8px 40px rgba(0,0,0,0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
