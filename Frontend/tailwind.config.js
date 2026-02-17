/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      /* -----------------------------
           Colors (Luxury Dark)
        ------------------------------ */
      colors: {
        bg: {
          main: "#0f0f10",
          elevated: "#141416",
          glass: "rgba(255,255,255,0.04)",
        },
        text: {
          primary: "#ffffff",
          secondary: "#b3b3b8",
          muted: "#8a8a90",
        },
        accent: "#6cf2c2",
        danger: "#ef4444",
      },

      /* -----------------------------
           Border Radius
        ------------------------------ */
      borderRadius: {
        xl: "20px",
        lg: "16px",
        md: "12px",
        sm: "8px",
      },

      /* -----------------------------
           Box Shadows (Soft Elevation)
        ------------------------------ */
      boxShadow: {
        soft: "0 8px 30px rgba(0,0,0,0.35)",
        lift: "0 16px 40px rgba(0,0,0,0.45)",
        glow: "0 0 0 1px rgba(255,255,255,0.06), 0 8px 30px rgba(0,0,0,0.35)",
      },

      /* -----------------------------
           Motion
        ------------------------------ */
      transitionTimingFunction: {
        premium: "cubic-bezier(0.22, 1, 0.36, 1)",
      },

      transitionDuration: {
        fast: "180ms",
        normal: "280ms",
        slow: "420ms",
      },

      /* -----------------------------
           Backdrop Blur
        ------------------------------ */
      backdropBlur: {
        glass: "14px",
      },
    },
  },
  plugins: [],
};
