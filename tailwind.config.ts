import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        studio: {
          bg: "#090a0f",
          panel: "#11131b",
          card: "#181b26",
          border: "#252938",
          accent: "#7c5cff",
          accent2: "#00d4ff",
          pink: "#ff3d81",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-kannada)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
