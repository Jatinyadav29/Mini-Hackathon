/** Colors from client/src/styles/tokens.css, so the share images match the app. */
export const COLOR = {
  bg: "#060a16",
  surface: "#0c1428",
  surface2: "#131e3a",
  surface3: "#1b2a4e",
  edge: "rgba(111, 155, 255, 0.32)",
  line: "rgba(255, 255, 255, 0.08)",
  fg: "#f2f5fb",
  dim: "#9ba6c2",
  brand: "#2a63f6",
  brandBright: "#6f9bff",
  volt: "#d4ff3a",
  voltInk: "#0b1000",
} as const;

export const RANK_COLOR = {
  bronze: "#e09a5f",
  silver: "#c5d0e0",
  gold: "#f7c948",
  elite: "#3fe0ff",
  legend: "#ff5fa8",
} as const;

export type Rank = keyof typeof RANK_COLOR;

/** The client's `squadRank` (features/squads/collection.ts): rank cut-offs for a squad OVR. */
export function squadRank(ovr: number): Rank {
  if (ovr >= 87) return "legend";
  if (ovr >= 83) return "elite";
  if (ovr >= 75) return "gold";
  if (ovr >= 65) return "silver";
  return "bronze";
}

/** A single card's rank: the same steps one notch higher, as card ratings run above squad OVRs. */
export function playerRank(rating: number): Rank {
  if (rating >= 90) return "legend";
  if (rating >= 86) return "elite";
  if (rating >= 75) return "gold";
  if (rating >= 65) return "silver";
  return "bronze";
}

/** Barlow Condensed for display type, Barlow for body (OFL, vendored in server/assets/fonts). */
export const FONT = { display: "Barlow Condensed", body: "Barlow" } as const;
