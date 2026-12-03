import { setTimeout as sleep } from "node:timers/promises";
import type { SeedPlayer } from "./fc24.js";

/**
 * Finds a player's transparent cutout on TheSportsDB (thesportsdb.com). The free test key is
 * limited to ~30 requests a minute, so calls are spaced out and a 429 waits and retries.
 */

export interface SportsDbCandidate {
  strPlayer?: string | null;
  strSport?: string | null;
  strGender?: string | null;
  dateBorn?: string | null;
  strCutout?: string | null;
}

/**
 * The search result that is this player: a male footballer born on the same day. Date of birth
 * is the only check, because names differ too much between sources ("Heung-min Son" vs "H. Son").
 */
export function matchCandidate(
  candidates: readonly SportsDbCandidate[],
  player: Pick<SeedPlayer, "dob">,
): SportsDbCandidate | undefined {
  if (!player.dob) return undefined;
  return candidates.find(
    (c) =>
      c.strSport === "Soccer" &&
      (c.strGender ?? "Male") === "Male" &&
      c.dateBorn?.slice(0, 10) === player.dob,
  );
}

export interface SportsDbClientOptions {
  apiKey: string;
  /** Minimum gap between requests. */
  intervalMs?: number;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<unknown>;
}

const BASE_URL = "https://www.thesportsdb.com/api/v1/json";
const MAX_RETRIES = 3;
/** Used when a 429 has no usable Retry-After header. */
const RATE_LIMIT_WAIT_MS = 60_000;

export function createSportsDbClient({
  apiKey,
  intervalMs = 2_100,
  fetch: fetchImpl = fetch,
  sleep: wait = sleep,
}: SportsDbClientOptions) {
  let nextSlot = 0;

  async function search(query: string): Promise<SportsDbCandidate[]> {
    const url = `${BASE_URL}/${encodeURIComponent(apiKey)}/searchplayers.php?p=${encodeURIComponent(query.replace(/ /g, "_"))}`;
    for (let attempt = 0; ; attempt++) {
      // Reserve a slot before awaiting, so concurrent callers queue up instead of all firing.
      const slot = Math.max(nextSlot, Date.now());
      nextSlot = slot + intervalMs;
      if (slot > Date.now()) await wait(slot - Date.now());

      const res = await fetchImpl(url, { signal: AbortSignal.timeout(15_000) });
      if (res.status === 429 && attempt < MAX_RETRIES) {
        const retryAfter = Number(res.headers.get("retry-after"));
        await wait(retryAfter > 0 ? retryAfter * 1000 : RATE_LIMIT_WAIT_MS);
        continue;
      }
      if (!res.ok) throw new Error(`TheSportsDB ${res.status} for "${query}"`);
      const body = (await res.json()) as { player?: SportsDbCandidate[] | null };
      return body.player ?? [];
    }
  }

  /** Cutout URL for the player, or null if they aren't found or have no cutout. */
  async function findCutout(player: Pick<SeedPlayer, "name" | "fullName" | "dob">) {
    const queries = [...new Set([player.fullName, player.name].filter(Boolean))];
    for (const query of queries) {
      const match = matchCandidate(await search(query), player);
      if (match) return match.strCutout || null;
    }
    return null;
  }

  return { search, findCutout };
}

export type SportsDbClient = ReturnType<typeof createSportsDbClient>;
