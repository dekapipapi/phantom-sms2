/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        p: {
          bg: "#060a10",
          surface: "#0b1120",
          card: "#111827",
          border: "#1a2438",
          accent: "#00ffa3",
          "accent-dim": "#00c980",
          glow: "rgba(0,255,163,0.07)",
          muted: "#5a6a80",
          text: "#d0dae8",
          bright: "#f1f5f9",
        },
      },
      fontFamily: {
        display: ['"Outfit"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.35s ease-out",
        "slide-up": "slideUp 0.35s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(6px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
