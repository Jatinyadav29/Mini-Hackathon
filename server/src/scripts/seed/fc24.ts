import {
  POSITIONS,
  toSearchName,
  type CardVariant,
  type Position,
} from "../../modules/players/player.constants.js";
import { cardRules } from "./cardRules.js";
import type { CsvRecord } from "./csv.js";
import { nationCode } from "./nations.js";

/**
 * Maps rows of Kaggle's "EA Sports FC 24 complete player dataset" (stefanoleone992,
 * `male_players.csv`) to seed players. That file holds every FIFA 15 – FC 24 update, so
 * `pickLatest` keeps each player's newest row from the newest version only.
 */

const OUTFIELD_STATS = ["pace", "shooting", "passing", "dribbling", "defending", "physic"] as const;
/** FC shows keeper cards as DIV/HAN/KIC/REF/SPE/POS in the same six face-stat slots. */
const KEEPER_STATS = [
  "goalkeeping_diving",
  "goalkeeping_handling",
  "goalkeeping_kicking",
  "goalkeeping_reflexes",
  "goalkeeping_speed",
  "goalkeeping_positioning",
] as const;

export const REQUIRED_COLUMNS = [
  "player_id",
  "fifa_version",
  "fifa_update",
  "short_name",
  "long_name",
  "player_positions",
  "overall",
  "potential",
  "age",
  "dob",
  "league_name",
  "club_name",
  "nationality_name",
  ...OUTFIELD_STATS,
  ...KEEPER_STATS.filter((k) => k !== "goalkeeping_speed"),
];

export interface SeedPlayer {
  /** sofifa player id, used to keep slugs stable across runs. */
  sourceId: string;
  slug: string;
  name: string;
  nation: string;
  nationCode: string;
  league: string;
  club: string;
  positions: Position[];
  rating: number;
  stats: { pac: number; sho: number; pas: number; dri: number; def: number; phy: number };
  price: number;
  /** From `cardRules` (Icon → marble, Future Star → frost); unset for everyone else. */
  cardVariant?: CardVariant;
  tags: string[];
  /** YYYY-MM-DD, used to match the player on TheSportsDB. */
  dob: string;
  /**
   * Latin-script words of the full name ("손흥민 Son Heung Min" → "Son Heung Min"). The best
   * TheSportsDB query: its search is fuzzy but the free key returns only the top hit.
   */
  fullName: string;
}

export type MapResult = { ok: true; player: SeedPlayer } | { ok: false; reason: string };

export function missingColumns(header: readonly string[]): string[] {
  return REQUIRED_COLUMNS.filter((column) => !header.includes(column));
}

/** Keeps the newest version's newest update of each player. Input order doesn't matter. */
export async function pickLatest(rows: AsyncIterable<CsvRecord>): Promise<CsvRecord[]> {
  let newestVersion = -Infinity;
  const latest = new Map<string, { version: number; update: number; row: CsvRecord }>();

  for await (const row of rows) {
    const version = Number(row.fifa_version);
    const update = Number(row.fifa_update);
    const id = row.player_id;
    if (!id || !Number.isFinite(version)) continue;
    newestVersion = Math.max(newestVersion, version);
    const seen = latest.get(id);
    if (!seen || version > seen.version || (version === seen.version && update > seen.update)) {
      latest.set(id, { version, update, row });
    }
  }

  return [...latest.values()].filter((e) => e.version === newestVersion).map((e) => e.row);
}

/** Coins for budget mode: roughly doubles every 7 rating points (60 → 10, 80 → 67, 90 → 174). */
export function priceFor(rating: number): number {
  return Math.max(1, Math.round(10 * 1.1 ** (rating - 60)));
}

export function slugify(value: string): string {
  return toSearchName(value).replace(/ /g, "-");
}

/** "L. Messi" + "Lionel Andrés Messi Cuccittini" → "Lionel Messi". "Pedri" stays "Pedri". */
export function displayName(shortName: string, longName: string): string {
  const match = /^(\p{L})\.\s+(.+)$/u.exec(shortName.trim());
  if (!match) return shortName.trim();
  const [, initial = "", rest = ""] = match;
  const first = longName.trim().split(/\s+/)[0] ?? "";
  const sameInitial =
    toSearchName(first).startsWith(toSearchName(initial)) &&
    /^[\p{Script=Latin}'’-]+$/u.test(first);
  return sameInitial ? `${first} ${rest}` : shortName.trim();
}

function latinWords(value: string): string {
  return value
    .split(/\s+/)
    .filter((word) => /^[\p{Script=Latin}'’.-]+$/u.test(word))
    .join(" ");
}

function int(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === "") return undefined;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 99 ? n : undefined;
}

const POSITION_SET = new Set<string>(POSITIONS);

export function mapRow(row: CsvRecord): MapResult {
  const shortName = row.short_name?.trim() ?? "";
  const name = displayName(shortName, row.long_name ?? "");
  if (!name) return { ok: false, reason: "no name" };

  const positions = (row.player_positions ?? "")
    .split(",")
    .map((p) => p.trim().toUpperCase())
    .filter((p): p is Position => POSITION_SET.has(p));
  if (positions.length === 0)
    return { ok: false, reason: `no known position (${row.player_positions})` };

  const rating = int(row.overall);
  if (rating === undefined) return { ok: false, reason: "no overall rating" };

  const league = row.league_name?.trim();
  const club = row.club_name?.trim();
  if (!league || !club) return { ok: false, reason: "no club (free agent or national team only)" };

  const nation = row.nationality_name?.trim() ?? "";
  const code = nationCode(nation);
  if (!code) return { ok: false, reason: `unknown nation "${nation}"` };

  const keys = positions[0] === "GK" ? KEEPER_STATS : OUTFIELD_STATS;
  // Older updates leave goalkeeping_speed empty: fall back to the keeper's sprint speed.
  const values = keys.map((k) =>
    int(row[k] || (k === "goalkeeping_speed" ? row.movement_sprint_speed : undefined)),
  );
  if (values.some((v) => v === undefined)) return { ok: false, reason: "missing face stats" };
  const [pac, sho, pas, dri, def, phy] = values as number[] as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];

  const sourceId = row.player_id ?? "";
  const card = cardRules({ rating, age: int(row.age), potential: int(row.potential) });
  return {
    ok: true,
    player: {
      sourceId,
      slug: `${slugify(name)}-${sourceId}`,
      name,
      nation,
      nationCode: code,
      league,
      club,
      positions,
      rating,
      stats: { pac, sho, pas, dri, def, phy },
      price: priceFor(rating),
      ...(card.cardVariant && { cardVariant: card.cardVariant }),
      tags: card.tags,
      dob: row.dob?.trim() ?? "",
      fullName: latinWords(row.long_name ?? ""),
    },
  };
}
