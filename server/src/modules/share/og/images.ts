import { logger } from "../../../config/logger.js";
import { IMAGE_FETCH_TIMEOUT_MS, IMAGE_MAX_BYTES } from "../share.constants.js";

/** A player cutout as a data URI satori can draw, or null (then the image shows initials). */
export type ImageLoader = (url: string) => Promise<string | null>;

const TYPES = new Set(["image/png", "image/jpeg"]);

/**
 * Cloudinary delivery URLs get a small PNG rendition (satori can't draw WebP or AVIF, and the
 * chips are under 100px). Other URLs are fetched as they are.
 */
export function thumbnailUrl(url: string) {
  return url.replace(
    /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/,
    "$1c_limit,w_200,h_200,f_png/",
  );
}

/**
 * Fetches over https only, with a timeout and a size cap; any failure is logged and gives null,
 * so one broken cutout never fails the whole image.
 */
export const fetchImage: ImageLoader = async (url) => {
  if (!url.startsWith("https://")) return null;
  try {
    const res = await fetch(thumbnailUrl(url), {
      signal: AbortSignal.timeout(IMAGE_FETCH_TIMEOUT_MS),
    });
    const type = res.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
    if (!res.ok || !TYPES.has(type)) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length > IMAGE_MAX_BYTES) return null;
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch (err) {
    logger.warn({ err, url }, "og image fetch failed");
    return null;
  }
};

/** Loads each distinct URL once, all at the same time. */
export async function loadImages(urls: readonly string[], load: ImageLoader) {
  const unique = [...new Set(urls)];
  const results = await Promise.all(unique.map((url) => load(url)));
  return new Map(unique.map((url, i) => [url, results[i] ?? null]));
}
