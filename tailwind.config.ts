import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Legacy gg-* tokens (kept for cart / orders / chef pages) ──
        "gg-sky":          "#89d0ed",   // → stitch primary
        "gg-sky-light":    "#baeaff",   // → stitch primary-fixed
        "gg-sky-tint":     "#0b200b",   // → surface-container-low tint
        "gg-sky-vivid":    "#89d0ed",   // same as primary
        "gg-green":        "#006300",   // → stitch secondary-container
        "gg-green-forest": "#006300",
        "gg-green-tint":   "#1a2f18",   // → surface-container-high
        "gg-ink":          "#cfeac8",   // → on-surface
        "gg-muted":        "#bfcab7",   // → on-surface-variant
        "gg-border":       "#404a3b",   // → outline-variant
        "gg-bg":           "#041704",   // → background
        "gg-card":         "#0b200b",   // → surface-container-low
        "gg-navy":         "#041704",   // → surface / background
        "gg-navy-mid":     "#0b200b",   // → surface-container-low
        "gg-navy-light":   "#404a3b",   // → outline-variant
        "gg-gold":         "#ffb59f",   // → tertiary

        // ── Stitch "Chromatic Hearth" design tokens ──
        "surface":                   "#041704",
        "surface-dim":               "#041704",
        "surface-container-lowest":  "#011202",
        "surface-container-low":     "#0b200b",
        "surface-container":         "#0f240f",
        "surface-container-high":    "#1a2f18",
        "surface-container-highest": "#243a22",
        "surface-bright":            "#293e26",
        "surface-variant":           "#243a22",
        "surface-tint":              "#89d0ed",
        "on-surface":                "#cfeac8",
        "on-surface-variant":        "#bfcab7",
        "inverse-surface":           "#cfeac8",
        "inverse-on-surface":        "#20351e",
        "outline":                   "#899483",
        "outline-variant":           "#404a3b",
        "primary":                   "#89d0ed",
        "primary-container":         "#005d75",
        "primary-fixed":             "#baeaff",
        "primary-fixed-dim":         "#89d0ed",
        "on-primary":                "#003544",
        "on-primary-container":      "#8dd4f1",
        "on-primary-fixed":          "#001f29",
        "on-primary-fixed-variant":  "#004d62",
        "inverse-primary":           "#0c6780",
        "secondary":                 "#82db6f",
        "secondary-container":       "#006300",
        "secondary-fixed":           "#9df888",
        "secondary-fixed-dim":       "#82db6f",
        "on-secondary":              "#003a00",
        "on-secondary-container":    "#85df72",
        "on-secondary-fixed":        "#002200",
        "on-secondary-fixed-variant":"#005300",
        "tertiary":                  "#ffb59f",
        "tertiary-container":        "#9f2c00",
        "tertiary-fixed":            "#ffdbd0",
        "tertiary-fixed-dim":        "#ffb59f",
        "on-tertiary":               "#5e1600",
        "on-tertiary-container":     "#ffbba7",
        "on-tertiary-fixed":         "#3a0a00",
        "on-tertiary-fixed-variant": "#852300",
        "error":                     "#ffb4ab",
        "error-container":           "#93000a",
        "on-error":                  "#690005",
        "on-error-container":        "#ffdad6",
      },
      fontFamily: {
        sans:     ["var(--font-inter)", "Inter", "sans-serif"],
        headline: ["var(--font-epilogue)", "Epilogue", "sans-serif"],
        body:     ["var(--font-inter)", "Inter", "sans-serif"],
        label:    ["var(--font-inter)", "Inter", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        btn:  "8px",
        xl:   "12px",
        "2xl":"16px",
        "3xl":"24px",
        "4xl":"32px",
      },
      boxShadow: {
        card:        "0 1px 3px rgba(0,0,0,0.3)",
        "card-lift": "0 20px 60px rgba(0,0,0,0.4), 0 4px 16px rgba(137,208,237,0.15)",
        "card-glow": "0 0 0 1px rgba(137,208,237,0.2), 0 8px 32px rgba(137,208,237,0.08)",
      },
      backgroundImage: {
        "hero-overlay": "linear-gradient(to bottom, rgba(4,23,4,0.2) 0%, rgba(4,23,4,0.65) 55%, rgba(4,23,4,0.96) 100%)",
        "card-overlay": "linear-gradient(to top, rgba(4,23,4,0.92) 0%, rgba(4,23,4,0.3) 50%, transparent 100%)",
        "green-dark":   "linear-gradient(180deg, #006300 0%, #041704 100%)",
      },
      keyframes: {
        "ken-burns": {
          "0%":   { transform: "scale(1.0) translate(0%, 0%)" },
          "50%":  { transform: "scale(1.08) translate(-1%, -1%)" },
          "100%": { transform: "scale(1.0) translate(0%, 0%)" },
        },
        marquee: {
          "0%":   { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "ken-burns": "ken-burns 8s ease-in-out infinite",
        marquee:     "marquee 28s linear infinite",
        float:       "float 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
