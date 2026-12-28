import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Onest", "Inter", "system-ui", "sans-serif"],
        serif: ["Onest", "Georgia", "serif"],
      },
      colors: {
        // Warm Minimalist — aksen netral hangat (bukan primer mencolok)
        skuy: {
          50:  "#f7f2ea",
          100: "#eee2d3",
          200: "#ddc6ac",
          300: "#c9a98c",
          400: "#b08a6a",   // --accent
          500: "#9a7455",
          600: "#6a4f38",   // --accent-ink (teks/link kecil)
          700: "#5a432f",
          800: "#483626",
          900: "#3a2c1f",
        },
        // Gradient endpoints hangat
        "skuy-from": "#c2a184",
        "skuy-to":   "#7e5a64",
        // Surface tokens
        surface:   "#efecdd",
        "surface-2": "#e6e2d0",
        canvas:    "#fbfaf3",
        ink:       "#1c1a1d",
        muted:     "#6b6862",
        subtle:    "#a8a495",
        line:      "#e2decf",
        cream:     "#f5f3e6",
        charcoal:  "#1c1a1d",
      },
      borderRadius: {
        "2xl":  "1rem",
        "3xl":  "1.25rem",
        "pill": "9999px",
      },
      boxShadow: {
        "skuy-sm": "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)",
        "skuy":    "0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)",
        "skuy-lg": "0 10px 30px rgba(0,0,0,0.08), 0 4px 10px rgba(0,0,0,0.04)",
      },
    },
  },
  plugins: [],
};
export default config;
