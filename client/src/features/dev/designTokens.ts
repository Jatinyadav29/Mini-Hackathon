/**
 * What the /dev/design sheet lists. Names are CSS custom properties from
 * styles/tokens.css (without the leading --); the sheet reads their live values.
 */

export type ColorToken = { name: string; utility: string; note?: string; translucent?: boolean };

export const SURFACES: ColorToken[] = [
  { name: "bg", utility: "bg-bg", note: "Page" },
  { name: "sunken", utility: "bg-sunken", note: "Wells, inputs" },
  { name: "surface", utility: "bg-surface", note: "Panels, cards, nav" },
  { name: "surface-2", utility: "bg-surface-2", note: "Popovers, menus, hover" },
  { name: "surface-3", utility: "bg-surface-3", note: "Tooltips, selected" },
];

export const TEXT: ColorToken[] = [
  { name: "fg", utility: "text-fg", note: "Primary text" },
  { name: "dim", utility: "text-dim", note: "Secondary text" },
  { name: "faint", utility: "text-faint", note: "Disabled, large labels only" },
  { name: "line", utility: "border-line", note: "Hairline", translucent: true },
  {
    name: "line-strong",
    utility: "border-line-strong",
    note: "Inputs, popover edges",
    translucent: true,
  },
];

export const BRAND: ColorToken[] = [
  { name: "brand", utility: "bg-brand", note: "Fill, white text" },
  { name: "brand-bright", utility: "text-brand-bright", note: "Blue text, rings, glow" },
  { name: "brand-deep", utility: "bg-brand-deep", note: "Gradient floor" },
  { name: "brand-soft", utility: "bg-brand-soft", note: "Selected wash", translucent: true },
  { name: "volt", utility: "bg-volt", note: "Accent: CTAs, live" },
  { name: "volt-soft", utility: "bg-volt-soft", note: "Accent wash", translucent: true },
];

export const STATUS: ColorToken[] = [
  { name: "success", utility: "text-success" },
  { name: "warning", utility: "text-warning" },
  { name: "danger", utility: "text-danger" },
  { name: "danger-solid", utility: "bg-danger-solid", note: "Fill, white text" },
];

export const CHEMISTRY: ColorToken[] = [
  { name: "chem-0", utility: "text-chem-0", note: "No link" },
  { name: "chem-1", utility: "text-chem-1", note: "Weak" },
  { name: "chem-2", utility: "text-chem-2", note: "Good" },
  { name: "chem-3", utility: "text-chem-3", note: "Perfect" },
];

export const PITCH: ColorToken[] = [
  { name: "pitch", utility: "bg-pitch" },
  { name: "pitch-stripe", utility: "bg-pitch-stripe" },
  { name: "pitch-line", utility: "border-pitch-line", translucent: true },
];

export const TIERS = [
  { id: "forged", label: "Forged", range: "< 65" },
  { id: "chrome", label: "Chrome", range: "65–74" },
  { id: "crown", label: "Crown", range: "75–85" },
  { id: "prism", label: "Prism", range: "86–89" },
  { id: "obsidian", label: "Obsidian", range: "90+" },
  { id: "neon", label: "Neon", range: "In form" },
  { id: "marble", label: "Marble", range: "Icons" },
  { id: "frost", label: "Frost", range: "Future stars" },
  { id: "nation", label: "Nation", range: "World Cup" },
  { id: "halftone", label: "Halftone", range: "Captain" },
] as const;

/** Text colours checked against every surface in the contrast table. */
export const CONTRAST_TEXT = [
  "fg",
  "dim",
  "faint",
  "brand-bright",
  "volt",
  "success",
  "warning",
  "danger",
  "chem-0",
  "chem-1",
  "chem-2",
  "chem-3",
];

/** Text-on-fill pairs: [text var, fill var, label]. */
export const CONTRAST_PAIRS: [string, string, string][] = [
  ["brand-fg", "brand", "Primary button"],
  ["volt-fg", "volt", "Volt button"],
  ["danger-fg", "danger-solid", "Danger fill"],
  ...TIERS.map(
    ({ id, label }) =>
      [`tier-${id}-ink`, `tier-${id}`, `${label} card ink`] as [string, string, string],
  ),
];

export const TYPE_SCALE = [
  {
    utility: "text-display",
    font: "font-ui",
    sample: "Build your XI",
    spec: "clamp 44→72 / 0.95 / 800",
  },
  {
    utility: "text-display display-sport",
    font: "font-ui",
    sample: "Matchday",
    spec: "+ display-sport: 900 / italic (synthesised) / uppercase",
  },
  {
    utility: "text-h1",
    font: "font-ui",
    sample: "Squad Draft Studio",
    spec: "clamp 34→44 / 1.05 / 700",
  },
  { utility: "text-h2", font: "font-ui", sample: "Your collection", spec: "32 / 1.1 / 700" },
  { utility: "text-h3", font: "font-ui", sample: "Midfield options", spec: "24 / 1.2 / 600" },
  { utility: "text-title", font: "font-ui", sample: "Kylian Mbappé", spec: "18 / 1.35 / 600" },
  {
    utility: "text-body",
    font: "font-ui",
    sample: "Pick five, keep one. Chemistry links players who share a nation or league.",
    spec: "16 / 1.55 / 400",
  },
  {
    utility: "text-small",
    font: "font-ui",
    sample: "Saved 2 minutes ago",
    spec: "14 / 1.45 / 400",
  },
  {
    utility: "text-caption",
    font: "font-ui",
    sample: "4-3-3 · 11 of 11 picked",
    spec: "12 / 1.4 / 400",
  },
  {
    utility: "text-micro",
    font: "font-ui",
    sample: "PAC SHO PAS DRI DEF PHY",
    spec: "11 / 1.3 / 600 / +0.08em",
  },
  { utility: "text-rating-xl", font: "font-num", sample: "91", spec: "Kodchasan 64 / 1 / 700" },
  { utility: "text-rating", font: "font-num", sample: "87 ST", spec: "Kodchasan 32 / 1 / 700" },
  {
    utility: "text-stat",
    font: "font-num",
    sample: "97 90 80 92 36 78",
    spec: "Kodchasan 15 / 1 / 600, tabular",
  },
];

export const RADII = ["chip", "control", "panel", "sheet"] as const;
export const SHADOWS = ["e1", "e2", "e3", "glow", "glow-volt", "glow-gold", "glow-danger"] as const;
export const EASINGS = ["glide", "swift", "surge", "pop"] as const;
export const DURATIONS = ["instant", "fast", "base", "slow", "slower", "count"] as const;
export const Z_INDEX = [
  "base",
  "raised",
  "sticky",
  "nav",
  "overlay",
  "modal",
  "popover",
  "toast",
  "tooltip",
] as const;
export const BREAKPOINTS = [
  ["xs", "30rem / 480px"],
  ["sm", "40rem / 640px"],
  ["md", "48rem / 768px"],
  ["lg", "64rem / 1024px"],
  ["xl", "80rem / 1280px"],
  ["2xl", "96rem / 1536px"],
] as const;
