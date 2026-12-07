/**
 * Seeds the Player collection from Kaggle's FC 24 dataset, with cutouts from TheSportsDB
 * re-hosted on Cloudinary. See server/README.md ("Seeding players").
 *
 *   npm run seed                     # top 1200 players by rating
 *   npm run seed -- --limit 2000 --file data/other.csv
 *   npm run seed -- --dry-run        # parse + map only: no DB, no network
 *   npm run seed -- --cards-only     # re-apply card rules to seeded players: DB only, no images
 */
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { z } from "zod";
import { connectDb, disconnectDb } from "../../config/db.js";
import { env } from "../../config/env.js";
import { logger } from "../../config/logger.js";
import { readCsvFile, type CsvRecord } from "./csv.js";
import { mapRow, missingColumns, pickLatest, type SeedPlayer } from "./fc24.js";
import { configureCloudinary, createImageResolver, loadCache, saveCache } from "./images.js";
import { applyCardRules, importPlayers } from "./importPlayers.js";
import { createSportsDbClient } from "./sportsDb.js";

const MIN_PLAYERS = 1000;
const CACHE_PATH = resolve("data/.seed-cache.json");

const { values: args } = parseArgs({
  options: {
    file: { type: "string", default: "data/male_players.csv" },
    limit: { type: "string", default: "1200" },
    "dry-run": { type: "boolean", default: false },
    "cards-only": { type: "boolean", default: false },
  },
});

const limit = Number(args.limit);
if (!Number.isInteger(limit) || limit < 1) {
  logger.fatal(`--limit must be a positive integer, got "${args.limit}"`);
  process.exit(1);
}
const dryRun = args["dry-run"];
const cardsOnly = args["cards-only"];

const SeedEnv = z.object({
  CLOUDINARY_URL: z
    .string({ error: "is required (cloudinary://<api_key>:<api_secret>@<cloud_name>)" })
    .startsWith("cloudinary://", "must start with cloudinary://"),
  THESPORTSDB_API_KEY: z.string().default("123"),
});

/** Fails on the first row if the file isn't the FC 24 export we map. */
async function* checkColumns(rows: AsyncIterable<CsvRecord>) {
  let checked = false;
  for await (const row of rows) {
    if (!checked) {
      const missing = missingColumns(Object.keys(row));
      if (missing.length > 0) throw new Error(`CSV is missing columns: ${missing.join(", ")}`);
      checked = true;
    }
    yield row;
  }
}

async function loadPlayers(file: string) {
  const rows = await pickLatest(checkColumns(readCsvFile(file)));
  const players: SeedPlayer[] = [];
  const skipped = new Map<string, number>();
  for (const row of rows) {
    const result = mapRow(row);
    if (result.ok) players.push(result.player);
    else skipped.set(result.reason, (skipped.get(result.reason) ?? 0) + 1);
  }
  players.sort((a, b) => b.rating - a.rating || Number(a.sourceId) - Number(b.sourceId));
  return {
    players: players.slice(0, limit),
    available: players.length,
    rows: rows.length,
    skipped,
  };
}

async function main() {
  const file = resolve(args.file);
  const seedEnv = dryRun || cardsOnly ? undefined : SeedEnv.safeParse(process.env);
  if (seedEnv && !seedEnv.success) {
    throw new Error(`Invalid seed environment variables:\n${z.prettifyError(seedEnv.error)}`);
  }

  logger.info(`reading ${file}`);
  const { players, available, rows, skipped } = await loadPlayers(file);
  logger.info(
    `${rows} players in the latest version, ${available} usable, seeding the top ${players.length}`,
  );
  if (skipped.size > 0) {
    const top = [...skipped].sort((a, b) => b[1] - a[1]).slice(0, 10);
    logger.info(`skipped: ${top.map(([reason, n]) => `${n}× ${reason}`).join("; ")}`);
  }
  if (players.length < MIN_PLAYERS) {
    logger.warn(`only ${players.length} players, fewer than the ${MIN_PLAYERS} the app expects`);
  }

  const themed = (variant: string) => players.filter((p) => p.cardVariant === variant);
  logger.info(
    `card rules: ${themed("marble").length} Icons (marble), ${themed("frost").length} Future Stars (frost)`,
  );

  if (cardsOnly && !dryRun) {
    await connectDb(env.MONGO_URI);
    try {
      const { matched, modified } = await applyCardRules(players);
      logger.info(`card rules applied: ${matched} players matched, ${modified} changed`);
    } finally {
      await disconnectDb();
    }
    return;
  }

  if (dryRun || !seedEnv?.success) {
    for (const p of players.slice(0, 3)) logger.info(p, "sample");
    logger.info("dry run: nothing written");
    return;
  }

  configureCloudinary(seedEnv.data.CLOUDINARY_URL);
  const cache = await loadCache(CACHE_PATH);
  const sportsDb = createSportsDbClient({ apiKey: seedEnv.data.THESPORTSDB_API_KEY });
  const resolveImage = createImageResolver(sportsDb, cache);

  // Ctrl+C keeps the finished lookups/uploads, so the next run picks up where this one stopped.
  process.once("SIGINT", () => {
    logger.warn("interrupted, saving progress");
    void saveCache(CACHE_PATH, cache).finally(() => process.exit(130));
  });

  await connectDb(env.MONGO_URI);
  try {
    const result = await importPlayers(players, {
      resolveImage,
      onBatch: async (done, total) => {
        await saveCache(CACHE_PATH, cache);
        logger.info(`${done}/${total} players written`);
      },
    });
    const found = players.filter((p) => cache.cutouts[p.slug]).length;
    logger.info(
      `done: ${result.inserted} inserted, ${result.updated} updated. ` +
        `${found}/${players.length} have a cutout, the rest use the silhouette`,
    );
  } finally {
    await saveCache(CACHE_PATH, cache);
    await disconnectDb();
  }
}

main().catch((error: unknown) => {
  logger.fatal({ err: error }, "seed failed");
  process.exitCode = 1;
});
