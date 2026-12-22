/** Cards per pack (captain pack and every slot pack). */
export const PACK_SIZE = 5;

/** A draft nobody touched for this long is deleted (TTL index on `expiresAt`). */
export const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

export const ACTIVE_STATUSES = ["captain", "drafting"] as const;
export const DRAFT_STATUSES = [...ACTIVE_STATUSES, "finished", "abandoned"] as const;
export type DraftStatus = (typeof DRAFT_STATUSES)[number];

/** A rating band and the chance that one card of a pack is drawn from it. */
export interface RatingTier {
  /** Lowest rating in the band (inclusive). The band ends below the previous tier's `min`. */
  min: number;
  weight: number;
}

/**
 * Slot packs: each card first rolls a band, then a player from it. Without bands the pool's
 * many 70s would crowd out the stars; with them a 90+ (a walkout) is rare but real.
 * Highest band first.
 */
export const SLOT_TIERS: readonly RatingTier[] = [
  { min: 90, weight: 5 },
  { min: 86, weight: 13 },
  { min: 80, weight: 37 },
  { min: 0, weight: 45 },
];

/** The captain pack is drawn only from players rated `CAPTAIN_MIN_RATING`+, top-heavy. */
export const CAPTAIN_MIN_RATING = 84;
export const CAPTAIN_TIERS: readonly RatingTier[] = [
  { min: 90, weight: 25 },
  { min: 87, weight: 35 },
  { min: CAPTAIN_MIN_RATING, weight: 40 },
];
