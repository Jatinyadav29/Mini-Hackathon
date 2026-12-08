const MINUTE_MS = 60 * 1000;

/** `GET /squads/public` orders: newest first, or most liked first. */
export const FEED_SORTS = ["new", "likes"] as const;
export type FeedSort = (typeof FEED_SORTS)[number];

export const FEED_PAGE_SIZE = { default: 12, max: 24 } as const;
export const COMMENTS_PAGE_SIZE = { default: 20, max: 50 } as const;

/** Longest comment, in characters, after trimming. */
export const COMMENT_MAX_LENGTH = 280;

/** Per client IP. Roomy enough for normal use, tight enough to stop a script spamming a squad. */
export const COMMUNITY_RATE_LIMITS = {
  /** Like and unlike share one bucket. */
  like: { windowMs: MINUTE_MS, limit: 60 },
  comment: { windowMs: 10 * MINUTE_MS, limit: 20 },
} as const;
