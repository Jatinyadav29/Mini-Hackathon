const MINUTE_MS = 60 * 1000;

/** The Open Graph / Twitter large card size. */
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/**
 * Rendered PNGs stay in Redis this long. A squad's key carries its `updatedAt`, so an edit makes
 * a new image at once; a match never changes after it is played.
 */
export const OG_CACHE_TTL_SECONDS = 24 * 60 * 60;

/** How long crawlers and browsers may keep a share image. */
export const OG_MAX_AGE_SECONDS = 60 * 60;

/** Per client IP. A cache miss renders an image (fonts, cutouts, layout): tens of ms of CPU. */
export const OG_RATE_LIMIT = { windowMs: MINUTE_MS, limit: 60 } as const;

export const IMAGE_FETCH_TIMEOUT_MS = 3_000;
export const IMAGE_MAX_BYTES = 1024 * 1024;

export const SITE_NAME = "Squad Draft Studio";
