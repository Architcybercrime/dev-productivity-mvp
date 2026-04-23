/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream:   { DEFAULT: "#FAF6F1", 100: "#F5EFE6", 200: "#E5DDD2" },
        graphite:{ DEFAULT: "#1C1B1A", 600: "#44413D", 400: "#78736C" },
        ember:   { DEFAULT: "#C2410C", 100: "#FFEDD5" },
        jade:    { DEFAULT: "#0F766E", 100: "#CCFBF1" },
        amber:   { DEFAULT: "#B45309", 100: "#FEF3C7" },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans:    ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: { tightest: '-0.04em' },
    },
  },
  plugins: [],
};
