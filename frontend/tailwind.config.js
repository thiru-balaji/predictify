/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff9db",
          100: "#fff0a8",
          200: "#ffe56c",
          300: "#ffd700",
          400: "#f5c400",
          500: "#d9a600"
        },
        canvas: {
          950: "#050505",
          900: "#090909",
          850: "#111111",
          800: "#171717"
        }
      },
      fontFamily: {
        display: ["Poppins", "sans-serif"],
        body: ["Inter", "sans-serif"]
      },
      boxShadow: {
        soft: "0 20px 50px rgba(0, 0, 0, 0.42)",
        "brand-glow": "0 12px 32px rgba(255, 215, 0, 0.22)",
        "brand-glow-strong": "0 20px 44px rgba(255, 215, 0, 0.3)"
      },
      backgroundImage: {
        "brand-radial":
          "radial-gradient(circle at top left, rgba(255, 215, 0, 0.18), transparent 32%), radial-gradient(circle at bottom right, rgba(255, 184, 0, 0.14), transparent 30%)"
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
        "fade-up": "fadeUp 0.65s ease-out both"
      }
    }
  },
  plugins: []
};
