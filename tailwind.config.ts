import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  // hover: styles only where a real pointer can hover, so taps on touch screens leave nothing stuck
  future: { hoverOnlyWhenSupported: true },
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["Space Grotesk", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
        editorial: ["\"Instrument Serif\"", "Georgia", "serif"],
        archivo: ["Archivo", "system-ui", "sans-serif"],
        unbounded: ["Unbounded", "Archivo", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "svc-card": "0 1px 2px rgb(var(--svc-text) / 0.04), 0 8px 24px rgb(var(--svc-text) / 0.04)",
        "svc-lift": "0 2px 4px rgb(var(--svc-text) / 0.05), 0 18px 40px rgb(var(--svc-text) / 0.08)",
      },
      colors: {
        // the services page's light theme (values in index.css)
        svc: {
          bg: "rgb(var(--svc-bg) / <alpha-value>)",
          surface: "rgb(var(--svc-surface) / <alpha-value>)",
          border: "rgb(var(--svc-border) / <alpha-value>)",
          text: "rgb(var(--svc-text) / <alpha-value>)",
          secondary: "rgb(var(--svc-text-secondary) / <alpha-value>)",
          muted: "rgb(var(--svc-text-muted) / <alpha-value>)",
          accent: "rgb(var(--svc-accent) / <alpha-value>)",
          "accent-hover": "rgb(var(--svc-accent-hover) / <alpha-value>)",
          "accent-text": "rgb(var(--svc-accent-text) / <alpha-value>)",
          "on-accent": "rgb(var(--svc-on-accent) / <alpha-value>)",
          tint: "rgb(var(--svc-accent-tint) / <alpha-value>)",
          ink: "rgb(var(--svc-ink) / <alpha-value>)",
          device: "rgb(var(--svc-device) / <alpha-value>)",
          navy: "rgb(var(--svc-navy) / <alpha-value>)",
          "band-text": "rgb(var(--svc-band-text) / <alpha-value>)",
          halo: "rgb(var(--svc-halo) / <alpha-value>)",
          success: "rgb(var(--svc-success) / <alpha-value>)",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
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
          from: { opacity: "0", transform: "translateY(30px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-in-left": {
          from: { opacity: "0", transform: "translateX(-30px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-up": "fade-up 0.6s ease-out forwards",
        "fade-in": "fade-in 0.6s ease-out forwards",
        "slide-in-left": "slide-in-left 0.6s ease-out forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
