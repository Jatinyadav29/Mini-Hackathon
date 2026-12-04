import type { RatingTier } from "./draft.constants.js";

/** A source of floats in [0, 1). */
export type Rng = () => number;

/** mulberry32: small, fast, good enough for packs. Same seed, same sequence. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a over a string, so each pack of a draft gets its own stream from the draft's seed. */
export function hashSeed(seed: number, key: string): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (const ch of key) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

export function packRng(seed: number, key: string): Rng {
  return mulberry32(hashSeed(seed, key));
}

export interface PoolPlayer {
  id: string;
  rating: number;
  /** Primary position, used to keep the captain pack varied. */
  primary?: string;
}

function tierOf(rating: number, tiers: readonly RatingTier[]) {
  const index = tiers.findIndex((tier) => rating >= tier.min);
  return index === -1 ? tiers.length - 1 : index;
}

function rollTier(rng: Rng, tiers: readonly RatingTier[]) {
  const total = tiers.reduce((sum, tier) => sum + tier.weight, 0);
  let roll = rng() * total;
  for (let i = 0; i < tiers.length; i++) {
    roll -= tiers[i]!.weight;
    if (roll < 0) return i;
  }
  return tiers.length - 1;
}

/**
 * Draws up to `size` distinct players. Each card rolls a rating band (`tiers`), then a player from
 * that band; an empty band falls back to the nearest lower band, then the nearest higher one.
 * With `distinctPrimary`, players sharing a primary position with an earlier card are skipped
 * while others are left. Deterministic for a given `rng` and pool order, so callers sort the pool.
 */
export function drawPack(
  pool: readonly PoolPlayer[],
  size: number,
  tiers: readonly RatingTier[],
  rng: Rng,
  { distinctPrimary = false } = {},
): PoolPlayer[] {
  const left = [...pool];
  const pack: PoolPlayer[] = [];
  const usedPrimaries = new Set<string>();

  while (pack.length < size && left.length > 0) {
    const wanted = rollTier(rng, tiers);
    const order = [
      wanted,
      ...Array.from({ length: tiers.length - wanted - 1 }, (_, i) => wanted + 1 + i),
      ...Array.from({ length: wanted }, (_, i) => wanted - 1 - i),
    ];
    const fresh = (p: PoolPlayer) =>
      !distinctPrimary || !p.primary || !usedPrimaries.has(p.primary);
    const candidates =
      order
        .map((t) => left.filter((p) => tierOf(p.rating, tiers) === t && fresh(p)))
        .find((band) => band.length > 0) ??
      order
        .map((t) => left.filter((p) => tierOf(p.rating, tiers) === t))
        .find((band) => band.length > 0)!;

    const picked = candidates[Math.floor(rng() * candidates.length)]!;
    pack.push(picked);
    left.splice(left.indexOf(picked), 1);
    if (picked.primary) usedPrimaries.add(picked.primary);
  }
  return pack;
}
