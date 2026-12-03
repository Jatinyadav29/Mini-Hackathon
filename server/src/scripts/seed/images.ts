import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { logger } from "../../config/logger.js";
import type { SeedPlayer } from "./fc24.js";
import type { SportsDbClient } from "./sportsDb.js";

/** Cloudinary folder (public_id prefix) for player cutouts. */
export const CLOUDINARY_FOLDER = "squad-draft/players";
const SILHOUETTE_ID = `${CLOUDINARY_FOLDER}/_silhouette`;

/** Our own neutral player silhouette, used when no cutout is found. Uploaded once as a PNG. */
const SILHOUETTE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbd5e1"/><stop offset="1" stop-color="#64748b"/></linearGradient></defs>
<circle cx="200" cy="140" r="72" fill="url(#g)"/>
<path d="M200 230c-88 0-150 50-158 170h316c-8-120-70-170-158-170z" fill="url(#g)"/>
</svg>`;

/**
 * What the seed has already done, so a re-run (or a resumed one after Ctrl+C) skips finished
 * lookups and uploads. Lives next to the CSV in the gitignored `data/` folder.
 */
interface SeedCache {
  /** slug → TheSportsDB cutout URL, or null when the player wasn't found / has none. */
  cutouts: Record<string, string | null>;
  /** slug → the Cloudinary URL and the source it was uploaded from. */
  uploads: Record<string, { source: string; url: string }>;
  silhouetteUrl?: string;
}

export async function loadCache(path: string): Promise<SeedCache> {
  try {
    const raw = JSON.parse(await readFile(path, "utf8")) as Partial<SeedCache>;
    return {
      cutouts: raw.cutouts ?? {},
      uploads: raw.uploads ?? {},
      silhouetteUrl: raw.silhouetteUrl,
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { cutouts: {}, uploads: {} };
    throw error;
  }
}

export async function saveCache(path: string, cache: SeedCache) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(cache, null, 2)}\n`);
}

/** Parses `cloudinary://<api_key>:<api_secret>@<cloud_name>` and configures the SDK. */
export function configureCloudinary(url: string) {
  const parsed = new URL(url);
  if (
    parsed.protocol !== "cloudinary:" ||
    !parsed.username ||
    !parsed.password ||
    !parsed.hostname
  ) {
    throw new Error(
      "CLOUDINARY_URL must look like cloudinary://<api_key>:<api_secret>@<cloud_name>",
    );
  }
  cloudinary.config({
    cloud_name: parsed.hostname,
    api_key: decodeURIComponent(parsed.username),
    api_secret: decodeURIComponent(parsed.password),
    secure: true,
  });
}

/** Uploads `source` (a URL or data URI) as a PNG under a fixed public_id. Returns the https URL. */
async function upload(source: string, publicId: string): Promise<string> {
  const result = await cloudinary.uploader.upload(source, {
    public_id: publicId,
    overwrite: true,
    format: "png",
    resource_type: "image",
  });
  return result.secure_url;
}

export type ImageResolver = (player: SeedPlayer) => Promise<string>;

/**
 * For each player: find their cutout on TheSportsDB, upload it to Cloudinary as
 * `squad-draft/players/<slug>`, and return that URL. Players without a cutout get the shared
 * silhouette. Both steps are cached by slug; an upload only repeats if the source URL changed.
 */
export function createImageResolver(sportsDb: SportsDbClient, cache: SeedCache): ImageResolver {
  let silhouetteUpload: Promise<string> | undefined;
  function silhouette() {
    if (cache.silhouetteUrl) return Promise.resolve(cache.silhouetteUrl);
    silhouetteUpload ??= upload(
      `data:image/svg+xml;base64,${Buffer.from(SILHOUETTE_SVG).toString("base64")}`,
      SILHOUETTE_ID,
    ).then((url) => (cache.silhouetteUrl = url));
    return silhouetteUpload;
  }

  return async (player) => {
    if (!(player.slug in cache.cutouts)) {
      try {
        cache.cutouts[player.slug] = await sportsDb.findCutout(player);
      } catch (error) {
        // Not cached, so the next run tries again. One flaky lookup shouldn't stop the seed.
        logger.warn(
          { err: error },
          `cutout lookup failed for ${player.slug}, using the silhouette`,
        );
        return silhouette();
      }
    }
    const source = cache.cutouts[player.slug];
    if (!source) return silhouette();

    const uploaded = cache.uploads[player.slug];
    if (uploaded?.source === source) return uploaded.url;
    const url = await upload(source, `${CLOUDINARY_FOLDER}/${player.slug}`);
    cache.uploads[player.slug] = { source, url };
    return url;
  };
}
