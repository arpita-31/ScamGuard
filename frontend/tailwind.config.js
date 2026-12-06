export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        navy: {
          950: "#050914",
          900: "#091022",
          850: "#0d162c",
          800: "#131f3b",
        },
      },
    },
  },
  plugins: [],
};
