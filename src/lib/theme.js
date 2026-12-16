

const APP_VERSION = "v1.33"

// ─────────────────────────────────────────────
//  QUANTSUN LOGO — rising sun SVG
//  Usage: <QuantSunLogo size={28} />
// ─────────────────────────────────────────────

const CATEGORY_COLORS = {
  "Algo Trading": "#C17F3A",
  "ML & Data Science": "#6366f1",
  "ML & Alpha Research": "#8b5cf6",
  "Options & Market Making": "#ec4899",
  "Quant Research": "#0ea5e9",
  "Discovery Program": "#10b981",
  "Fellowship": "#14b8a6",
  "Conference": "#94a3b8",
  "Trading Simulation": "#f97316",
  "Portfolio Management": "#84cc16",
  "Competitive Programming": "#e879f9",
  "Research": "#fb923c",
}

// ── SUBJECT_COLORS: subject name → accent color ──────────────────────────────
// FILE: src/constants/config.js  (when splitting)
// Both old and new name variants included for backwards-compatibility

const SUBJECT_COLORS = {
  // Keys here become the filter TAGS in LearningPath — canonical names only
  "Mathematics":         "#C17F3A",
  "Comp Sci":            "#6366f1",
  "Programming":         "#10b981",
  "Finance & Economics": "#0ea5e9",
  "Machine Learning":    "#ec4899",
}
// Aliases used only for colour lookups — NOT rendered as filter tags

const SUBJECT_COLOR_LOOKUP = {
  ...SUBJECT_COLORS,
  "Finance and Economics": "#0ea5e9",
  "Machine learning":      "#ec4899",
}

// ─────────────────────────────────────────────
//  STORAGE HOOK
// ─────────────────────────────────────────────


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/hooks/useStorage.js  (when splitting into separate files)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { APP_VERSION, CATEGORY_COLORS, SUBJECT_COLORS, SUBJECT_COLOR_LOOKUP }
