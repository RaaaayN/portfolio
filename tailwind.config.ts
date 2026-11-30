import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: "#EEF0EC", deep: "#E2E5DF" },
        ink: "#1C1F24",
        graphite: "#5B6169",
        rule: "#C7CCC4",
        exp: "#1F4FD8",
        proj: { DEFAULT: "#F2600C", ink: "#B3440C" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
