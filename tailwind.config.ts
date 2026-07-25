import type { Config } from "tailwindcss";

// Design tokens extracted from the existing منصة المسار HTML platform
// (manasa-almasar-math-*.html) to preserve its exact visual identity.
// Do not invent a new palette here — these are the platform's real brand colors.
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#16233F",     // primary text / headers
          blue: "#2E5AAC",     // primary brand blue (buttons, active states)
          "blue-light": "#CFE0FF",
          "blue-lighter": "#EEF3FE",
          "blue-pale": "#F3F6FB",
          purple: "#7D5FD3",   // secondary accent (badges, AI assistant)
          teal: "#1E9E8B",     // success / progress / science subject
          amber: "#E8A33D",    // coins / rewards / gamification
          "amber-light": "#FFD98A",
          red: "#E4574C",      // errors / mistakes
          brown: "#5A3A00",    // shop / collectibles accent
        },
      },
      fontFamily: {
        display: ["var(--font-cairo)", "sans-serif"],
        body: ["var(--font-cairo)", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
