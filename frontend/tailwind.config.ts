import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        mist: "#f3f4f6",
        sky: "#dff3ff",
        ocean: "#0f4c81",
        coral: "#ff7a59",
        sand: "#fff4dc",
        pine: "#124734"
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"]
      },
      boxShadow: {
        glow: "0 20px 70px rgba(15, 76, 129, 0.18)"
      },
      backgroundImage: {
        "hero-wash": "radial-gradient(circle at top left, rgba(255,122,89,0.18), transparent 30%), radial-gradient(circle at top right, rgba(15,76,129,0.22), transparent 34%), linear-gradient(180deg, #fcfffe 0%, #eff8ff 100%)"
      }
    }
  },
  plugins: []
};

export default config;

