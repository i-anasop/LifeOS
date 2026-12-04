import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        surface: {
          DEFAULT: "hsl(var(--surface))",
          elevated: "hsl(var(--surface-elevated))",
        },
        border: "hsl(var(--border))",
        text: {
          primary: "hsl(var(--text-primary))",
          secondary: "hsl(var(--text-secondary))",
        },
        brand: "hsl(var(--brand))",
        accent: {
          DEFAULT: "hsl(var(--accent-primary))",
          primary: "hsl(var(--accent-primary))",
          foreground: "hsl(var(--accent-foreground))",
          success: "hsl(var(--accent-success))",
          warning: "hsl(var(--accent-warning))",
          danger: "hsl(var(--accent-danger))",
        },
        // shadcn/ui compatibility aliases mapped onto the LifeOS tokens
        foreground: "hsl(var(--text-primary))",
        muted: {
          DEFAULT: "hsl(var(--surface-elevated))",
          foreground: "hsl(var(--text-secondary))",
        },
        card: {
          DEFAULT: "hsl(var(--surface))",
          foreground: "hsl(var(--text-primary))",
        },
        popover: {
          DEFAULT: "hsl(var(--surface-elevated))",
          foreground: "hsl(var(--text-primary))",
        },
        primary: {
          DEFAULT: "hsl(var(--accent-primary))",
          foreground: "hsl(var(--accent-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--surface-elevated))",
          foreground: "hsl(var(--text-primary))",
        },
        destructive: {
          DEFAULT: "hsl(var(--accent-danger))",
          foreground: "hsl(0 0% 100%)",
        },
        input: "hsl(var(--border))",
        ring: "hsl(var(--accent-primary))",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-geist-sans)", "var(--font-inter)", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        // UI_DESIGN_SYSTEM type scale: 12/14/16/18/24/32/48/64
        xs: ["12px", "16px"],
        sm: ["14px", "20px"],
        base: ["16px", "24px"],
        lg: ["18px", "28px"],
        "2xl": ["24px", "32px"],
        "3xl": ["32px", "40px"],
        "5xl": ["48px", "52px"],
        "6xl": ["64px", "68px"],
      },
      borderRadius: {
        xl: "20px",
        lg: "16px",
        md: "12px",
        sm: "8px",
      },
      backgroundImage: {
        "mood-gradient": "linear-gradient(135deg, #18B566, #7DDBA8)",
        "ai-glass":
          "linear-gradient(160deg, rgba(24,181,102,0.14), rgba(255,255,255,0.4))",
      },
      boxShadow: {
        glow: "0 10px 28px rgba(24, 181, 102, 0.22)",
        card: "0 1px 2px rgba(16, 32, 24, 0.04), 0 16px 40px -24px rgba(16, 32, 24, 0.18)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          from: { backgroundPosition: "200% 0" },
          to: { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-up": "fade-up 0.35s cubic-bezier(0.21, 1.02, 0.73, 1) both",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
