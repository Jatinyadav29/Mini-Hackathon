import type { CardVariant, Player, SquadCardTheme } from "@/types";
import type { RevealMotion } from "./useRevealMotion";

/** mini 64×88 (pitch chip) · sm 120×168 · md 180×252 · lg 300×420, all 5:7. */
export type CardSize = "mini" | "sm" | "md" | "lg";

/** Frame silhouettes. The base card is a plain rounded rect; variants clip their own shape. */
export type CardShape =
  "shield" | "shield-notched" | "shield-pointed" | "angular" | "rounded" | "arched" | "skewed";

export interface CardVariantMeta {
  label: string;
  shape: CardShape;
  /**
   * Which effect layers the variant paints (CARD_DESIGNS.md). The base always
   * renders shine and glare (`false` = left unstyled). Only rendered when set:
   * `streak` (light bar sweeping across on hover), `embers` (particles drifting
   * up, not on `mini`), `sparkles` (small stars), `backdrop` (a scene behind the
   * art, cut into this many slices), `echo` (a blurred copy of the cutout behind
   * it) and `watermark` (the nation code, faded).
   */
  layers: {
    shine: boolean;
    glare: boolean;
    streak?: boolean;
    embers?: boolean;
    sparkles?: boolean;
    backdrop?: number;
    echo?: boolean;
    watermark?: boolean;
  };
  /** How the card lands when it turns face up (useRevealMotion). */
  reveal?: RevealMotion;
}

/** One entry per variant. Typed as a full Record, so adding a variant forces an entry here. */
export const CARD_VARIANTS: Record<CardVariant, CardVariantMeta> = {
  forged: { label: "Forged", shape: "shield-notched", layers: { shine: false, glare: true } },
  chrome: {
    label: "Chrome",
    shape: "shield-notched",
    layers: { shine: true, glare: true, streak: true },
  },
  crown: {
    label: "Crown",
    shape: "shield-pointed",
    layers: { shine: true, glare: true, streak: true },
  },
  prism: { label: "Prism", shape: "shield", layers: { shine: true, glare: true } },
  obsidian: {
    label: "Obsidian",
    shape: "angular",
    layers: { shine: true, glare: true, embers: true },
    reveal: "thud",
  },
  neon: {
    label: "Neon",
    shape: "rounded",
    layers: { shine: true, glare: false, backdrop: 1 },
    reveal: "flicker",
  },
  marble: {
    label: "Marble",
    shape: "arched",
    layers: { shine: false, glare: true, sparkles: true },
  },
  frost: {
    label: "Frost",
    shape: "shield",
    layers: { shine: true, glare: true, sparkles: true, echo: true },
  },
  nation: {
    label: "Nation",
    shape: "shield-notched",
    layers: { shine: false, glare: true, backdrop: 12, watermark: true },
  },
  halftone: {
    label: "Halftone",
    shape: "skewed",
    layers: { shine: false, glare: false, backdrop: 1 },
    reveal: "pop",
  },
};

const isCardVariant = (value: unknown): value is CardVariant =>
  typeof value === "string" && Object.hasOwn(CARD_VARIANTS, value);

/** Tag the API adds to this week's In-Form players. */
export const IN_FORM_TAG = "in-form";

/** Squad themes in picker order (same set as the server's `SQUAD_CARD_THEMES`). */
export const SQUAD_CARD_THEMES: readonly SquadCardTheme[] = [
  "auto",
  "forged",
  "chrome",
  "crown",
  "prism",
  "obsidian",
  "neon",
  "marble",
  "frost",
  "nation",
];

export interface SquadCardContext {
  /** The squad's card theme; `auto` (or unset) leaves the player's own design. */
  theme?: SquadCardTheme;
  /** This card is the squad's captain. */
  captain?: boolean;
}

/**
 * Picks a card design (CARD_DESIGNS.md → Themed variant rules). First match wins:
 * squad captain → squad theme → the player's stored `cardVariant` → weekly In-Form → rating.
 */
export function resolveVariant(
  player: Pick<Player, "rating" | "cardVariant"> & { tags?: readonly string[] },
  squad: SquadCardContext = {},
): CardVariant {
  if (squad.captain) return "halftone";
  if (squad.theme && squad.theme !== "auto" && isCardVariant(squad.theme)) return squad.theme;
  if (isCardVariant(player.cardVariant)) return player.cardVariant;
  if (player.tags?.includes(IN_FORM_TAG)) return "neon";
  if (player.rating >= 90) return "obsidian";
  if (player.rating >= 86) return "prism";
  if (player.rating >= 75) return "crown";
  if (player.rating >= 65) return "chrome";
  return "forged";
}
