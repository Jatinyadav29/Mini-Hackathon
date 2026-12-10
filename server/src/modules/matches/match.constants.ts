const MINUTE_MS = 60 * 1000;

/** Match length in minutes. Events fall on minutes 1..MATCH_MINUTES (no stoppage time). */
export const MATCH_MINUTES = 90;

export const MATCH_SIDES = ["home", "away"] as const;
export type MatchSide = (typeof MATCH_SIDES)[number];

/** What a ticker line can be. A goal is on target by definition; a save is on target, kept out. */
export const MATCH_EVENT_TYPES = ["goal", "save", "miss", "yellow"] as const;
export type MatchEventType = (typeof MATCH_EVENT_TYPES)[number];

/** How good the look at goal was; sets the chance's base xG (see `CHANCE_KINDS`). */
export const CHANCE_TYPES = ["big", "box", "header", "long", "penalty"] as const;
export type ChanceType = (typeof CHANCE_TYPES)[number];

/** Most matches `GET /matches/me` returns, newest first. */
export const RECENT_MATCHES_LIMIT = 20;

/**
 * A random opponent is a public, full squad of someone else within this many OVR points of the
 * caller's squad; with none that close, any public full squad of someone else.
 */
export const RANDOM_OPPONENT_OVR_RANGE = 4;

/** Per client IP. A match is cheap, but each one is a stored document. */
export const MATCH_RATE_LIMIT = { windowMs: 10 * MINUTE_MS, limit: 30 } as const;
