/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        alabaster: "#FAF9F6",
        surface: "#FFFFFF",
        hairline: "#EAE8E3",
        charcoal: "#18181B",
        stone: "#71717A",
        sage: {
          50: "#F4F6F3",
          100: "#E6ECE3",
          200: "#CDD9C8",
          600: "#5B7053",
          700: "#475941",
        },
        sand: {
          50: "#F7F5F0",
          100: "#EFECE4",
          200: "#DFD9CA",
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', '"Playfair Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 1px 3px 0 rgba(24, 24, 27, 0.03), 0 1px 2px -1px rgba(24, 24, 27, 0.03)",
        elevated: "0 12px 32px -8px rgba(24, 24, 27, 0.07)",
      },
    },
  },
  plugins: [],
};
