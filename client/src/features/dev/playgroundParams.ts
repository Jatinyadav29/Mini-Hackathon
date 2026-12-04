import { CARD_VARIANTS, type CardSize } from "@/components/cards/cardVariants";
import type { CardVariant } from "@/types";

export const ALL_VARIANTS = Object.keys(CARD_VARIANTS) as CardVariant[];
export const ALL_SIZES: CardSize[] = ["mini", "sm", "md", "lg"];

/** "system" follows the OS setting; "on"/"off" override it through MotionConfig. */
export type ReducedMotionMode = "system" | "on" | "off";
export type Stage = "bg" | "surface" | "pitch";

export interface PlaygroundState {
  variants: CardVariant[];
  sizes: CardSize[];
  /** A SAMPLE_PLAYERS id, or SAMPLE_WITH_ART's. */
  player: string;
  tilt: boolean;
  reducedMotion: ReducedMotionMode;
  faceDown: boolean;
  selected: boolean;
  stage: Stage;
}

export const DEFAULTS: PlaygroundState = {
  variants: ALL_VARIANTS,
  sizes: ["sm", "md", "lg"],
  player: "dev-art",
  tilt: true,
  reducedMotion: "system",
  faceDown: false,
  selected: false,
  stage: "bg",
};

const RM_MODES: ReducedMotionMode[] = ["system", "on", "off"];
const STAGES: Stage[] = ["bg", "surface", "pitch"];

/** Keeps the known values of a comma list, in canonical order. Unknown or empty → fallback. */
function parseList<T extends string>(raw: string | null, known: readonly T[], fallback: T[]): T[] {
  if (raw === null) return fallback;
  const wanted = new Set(raw.split(","));
  const picked = known.filter((k) => wanted.has(k));
  return picked.length ? picked : fallback;
}

const pick = <T extends string>(raw: string | null, known: readonly T[], fallback: T): T =>
  known.includes(raw as T) ? (raw as T) : fallback;

const flag = (raw: string | null, fallback: boolean) =>
  raw === "1" ? true : raw === "0" ? false : fallback;

/** URL → state. Anything missing or unrecognised falls back to DEFAULTS. */
export function parsePlayground(params: URLSearchParams): PlaygroundState {
  return {
    variants: parseList(params.get("v"), ALL_VARIANTS, DEFAULTS.variants),
    sizes: parseList(params.get("s"), ALL_SIZES, DEFAULTS.sizes),
    player: params.get("p") || DEFAULTS.player,
    tilt: flag(params.get("tilt"), DEFAULTS.tilt),
    reducedMotion: pick(params.get("rm"), RM_MODES, DEFAULTS.reducedMotion),
    faceDown: flag(params.get("down"), DEFAULTS.faceDown),
    selected: flag(params.get("sel"), DEFAULTS.selected),
    stage: pick(params.get("bg"), STAGES, DEFAULTS.stage),
  };
}

const sameList = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

/** State → URL, writing only what differs from DEFAULTS, so the default view is a bare /dev/cards. */
export function serializePlayground(state: PlaygroundState): URLSearchParams {
  const out = new URLSearchParams();
  if (!sameList(state.variants, DEFAULTS.variants)) out.set("v", state.variants.join(","));
  if (!sameList(state.sizes, DEFAULTS.sizes)) out.set("s", state.sizes.join(","));
  if (state.player !== DEFAULTS.player) out.set("p", state.player);
  if (state.tilt !== DEFAULTS.tilt) out.set("tilt", state.tilt ? "1" : "0");
  if (state.reducedMotion !== DEFAULTS.reducedMotion) out.set("rm", state.reducedMotion);
  if (state.faceDown !== DEFAULTS.faceDown) out.set("down", state.faceDown ? "1" : "0");
  if (state.selected !== DEFAULTS.selected) out.set("sel", state.selected ? "1" : "0");
  if (state.stage !== DEFAULTS.stage) out.set("bg", state.stage);
  return out;
}

/** Adds or removes one item, keeping canonical order and never leaving the list empty. */
export function toggleIn<T extends string>(list: readonly T[], item: T, known: readonly T[]): T[] {
  const next = list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
  return next.length ? known.filter((k) => next.includes(k)) : [...list];
}
