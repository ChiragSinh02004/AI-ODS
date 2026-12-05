/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        midnight:  "#030407",
        cobalt:    "#1558C9",
        acid:      "#D4FF24",
        terminal:  "#00FF9C",
        ghost:     "#E8ECF1",
        smoke:     "#8A93A6",
      },
      fontFamily: {
        display: ["Orbitron", "sans-serif"],
        mono:    ["JetBrains Mono", "monospace"],
        body:    ["Inter", "sans-serif"],
      },
      backdropBlur: { xs: "2px" },
      animation: {
        "scan": "scan 3s linear infinite",
        "pulse-acid": "pulseAcid 1.6s ease-in-out infinite",
      },
      keyframes: {
        scan: {
          "0%":   { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)"  },
        },
        pulseAcid: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(212,255,36,0.7)" },
          "50%":     { boxShadow: "0 0 0 12px rgba(212,255,36,0)" },
        },
      },
    },
  },
  plugins: [],
};