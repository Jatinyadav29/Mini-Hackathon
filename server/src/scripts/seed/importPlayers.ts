import { PlayerModel } from "../../modules/players/player.model.js";
import type { SeedPlayer } from "./fc24.js";
import type { ImageResolver } from "./images.js";

export interface ImportOptions {
  resolveImage: ImageResolver;
  /** Players per bulkWrite. Each batch is written as soon as its images are ready. */
  batchSize?: number;
  /** Players whose images are resolved at once (lookups are still rate-limited one by one). */
  concurrency?: number;
  /** Called after each batch is written, e.g. to save the image cache and log progress. */
  onBatch?: (done: number, total: number) => Promise<void> | void;
}

/** Runs `fn` over `items` with at most `limit` in flight, keeping result order. */
async function mapPool<T, R>(items: readonly T[], limit: number, fn: (item: T) => Promise<R>) {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i] as T);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/**
 * Upserts players by slug. Existing documents keep their `_id` (squads reference it), and
 * players missing from this run are left alone. Every document goes through Player validation
 * first, which also fills `searchName` (bulkWrite itself skips the hook).
 */
export async function importPlayers(
  players: readonly SeedPlayer[],
  { resolveImage, batchSize = 50, concurrency = 3, onBatch }: ImportOptions,
) {
  let inserted = 0;
  let updated = 0; // matched an existing slug (always rewritten: updatedAt changes)

  for (let start = 0; start < players.length; start += batchSize) {
    const batch = players.slice(start, start + batchSize);
    const imageUrls = await mapPool(batch, concurrency, resolveImage);

    const docs = await Promise.all(
      batch.map(async (player, i) => {
        const fields = {
          slug: player.slug,
          name: player.name,
          nation: player.nation,
          nationCode: player.nationCode,
          league: player.league,
          club: player.club,
          positions: player.positions,
          rating: player.rating,
          stats: player.stats,
          price: player.price,
          imageUrl: imageUrls[i] ?? "",
          tags: player.tags,
          ...(player.cardVariant && { cardVariant: player.cardVariant }),
        };
        const doc = new PlayerModel(fields);
        await doc.validate(); // throws on bad data, and its pre-hook sets searchName
        return { ...fields, searchName: doc.searchName };
      }),
    );

    const result = await PlayerModel.bulkWrite(
      docs.map((fields) => ({
        updateOne: {
          filter: { slug: fields.slug },
          // A player who no longer matches a card rule goes back to their rating tier.
          update: fields.cardVariant
            ? { $set: fields }
            : { $set: fields, $unset: { cardVariant: "" } },
          upsert: true,
        },
      })),
      { ordered: false },
    );
    inserted += result.upsertedCount;
    updated += result.matchedCount;
    await onBatch?.(start + batch.length, players.length);
  }

  return { inserted, updated };
}

/**
 * Rewrites only `cardVariant` and `tags` of players already in the DB (matched by slug), for
 * `npm run seed -- --cards-only`: no image lookups, no Cloudinary. Unknown slugs are skipped.
 */
export async function applyCardRules(players: readonly SeedPlayer[]) {
  const result = await PlayerModel.bulkWrite(
    players.map((player) => ({
      updateOne: {
        filter: { slug: player.slug },
        update: player.cardVariant
          ? { $set: { cardVariant: player.cardVariant, tags: player.tags } }
          : { $set: { tags: player.tags }, $unset: { cardVariant: "" } },
      },
    })),
    { ordered: false },
  );
  return { matched: result.matchedCount, modified: result.modifiedCount };
}
