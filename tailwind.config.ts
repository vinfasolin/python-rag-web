import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0b0b0f",
        panel: "#12131a",
        panel2: "#171923",
        line: "#252838",
        text: "#f7f8fa",
        muted: "#9ca3af",
        accent: "#e9c98b",
        accent2: "#c79c5f",
        success: "#60d394",
        danger: "#ff6b6b"
      },
      boxShadow: {
        soft: "0 20px 60px rgba(0,0,0,0.28)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
