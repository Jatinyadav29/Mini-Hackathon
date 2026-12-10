/** `this week` = the last 7 days, rolling. */
export const LEADERBOARD_PERIODS = ["week", "all"] as const;
export type LeaderboardPeriod = (typeof LEADERBOARD_PERIODS)[number];

export const LEADERBOARD_SORTS = ["likes", "ovr", "chemistry"] as const;
export type LeaderboardSort = (typeof LEADERBOARD_SORTS)[number];

export const LEADERBOARD_SIZE = { default: 20, max: 50 } as const;

export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** How long a board is served from Redis before it is worked out again (ARCHITECTURE.md). */
export const LEADERBOARD_TTL_SECONDS = 60;
