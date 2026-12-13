import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
	],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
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
        // Upepo Teams Brand Palette
        // Darkened from the original brand tints so white text on buttons, and
        // coloured text on white, meet WCAG AA contrast (4.5:1).
        energeticOrange: '#C94A14', // Buttons, CTAs, highlights (was #FF6F3C)
        trustworthyBlue: '#2F6FC4', // Headers, nav, links (was #4A90E2)
        freshGreen: '#7ED957',      // Success, badges, progress
        accentPurple: '#8A4BA3',    // Icons, highlights, community (was #9B59B6)
        softCream: '#FDF6F0',       // Backgrounds, cards, whitespace
        lightGray: '#E0E0E0',       // Dividers, subtle backgrounds
        darkGray: '#333333',        // Body text, headings
        // Legacy Upepo colors (for reference)
        upepo: {
          blue: '#0369A1', // was #0EA5E9
          teal: '#0F766E', // was #14B8A6
          dark: '#0F172A',
          light: '#F8FAFC',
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
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    // `lite:` styles apply in low-data mode (html.lite), see app/layout.tsx.
    ({ addVariant }: { addVariant: (name: string, def: string) => void }) => addVariant("lite", ".lite &"),
  ],
} satisfies Config

export default config
