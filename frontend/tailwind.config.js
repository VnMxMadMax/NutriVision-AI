/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#FAFAF9",
        paper: "#FFFFFF",
        subtle: "#F5F5F4",
        border: "#E7E5E4",
        primary: {
          DEFAULT: "#4F772D",
          light: "#90A955",
          dark: "#31572C",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#ECF39E",
          foreground: "#31572C",
        },
        accent: {
          DEFAULT: "#D97706",
          hover: "#B45309",
        },
        text: {
          primary: "#1C1C1E",
          secondary: "#57534E",
          muted: "#A8A29E",
        },
        success: "#4F772D",
        warning: "#F59E0B",
        error: "#EF4444",
        info: "#3B82F6",
      },
      fontFamily: {
        heading: ['Manrope', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(79, 119, 45, 0.05)',
        float: '0 10px 40px -10px rgba(79, 119, 45, 0.1)',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};