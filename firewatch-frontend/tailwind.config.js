import defaultTheme from "tailwindcss/defaultTheme"

/** @type {import('tailwindcss').Config} */
export default {
  // Tell Tailwind which files to scan for class names.
  // It only includes CSS for classes it actually finds -- no unused bloat.
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      // CSS variable-based color system used by shadcn/ui.
      // Values are defined in src/index.css and can be swapped for theming.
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
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar))",
          foreground: "hsl(var(--sidebar-foreground))",
          muted: "hsl(var(--sidebar-muted))",
          border: "hsl(var(--sidebar-border))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          active: "hsl(var(--sidebar-active))",
          "active-foreground": "hsl(var(--sidebar-active-foreground))",
        },
        sev: {
          low: {
            DEFAULT: "hsl(var(--sev-low))",
            foreground: "hsl(var(--sev-low-foreground))",
          },
          medium: {
            DEFAULT: "hsl(var(--sev-medium))",
            foreground: "hsl(var(--sev-medium-foreground))",
          },
          high: {
            DEFAULT: "hsl(var(--sev-high))",
            foreground: "hsl(var(--sev-high-foreground))",
          },
          critical: {
            DEFAULT: "hsl(var(--sev-critical))",
            foreground: "hsl(var(--sev-critical-foreground))",
          },
        },
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
        },
        brand: "hsl(var(--brand))",
        "table-head": "hsl(var(--table-head))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
      },
      // Font stacks and the small shadow are CSS variables (index.css) so the
      // Classic style can swap them back to the stock look.
      fontFamily: {
        sans: ["var(--font-sans)"],
        figure: ["var(--font-figure)"],
        mono: [...defaultTheme.fontFamily.mono],
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
      },
    },
  },
  plugins: [],
}
