import { describe, expect, it, vi } from "vitest";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { readCsv, type CsvRecord } from "../src/scripts/seed/csv.js";
import {
  displayName,
  mapRow,
  missingColumns,
  pickLatest,
  priceFor,
  REQUIRED_COLUMNS,
  type SeedPlayer,
} from "../src/scripts/seed/fc24.js";
import { cardRules } from "../src/scripts/seed/cardRules.js";
import { createImageResolver } from "../src/scripts/seed/images.js";
import { applyCardRules, importPlayers } from "../src/scripts/seed/importPlayers.js";
import { nationCode } from "../src/scripts/seed/nations.js";
import { createSportsDbClient, matchCandidate } from "../src/scripts/seed/sportsDb.js";
import { useTestDb } from "./helpers/db.js";

const upload = vi.hoisted(() =>
  vi.fn(async (_source: string, options: { public_id: string }) => ({
    secure_url: `https://res.cloudinary.test/${options.public_id}.png`,
  })),
);
vi.mock("cloudinary", () => ({ v2: { config: vi.fn(), uploader: { upload } } }));

async function collect<T>(items: AsyncIterable<T>): Promise<T[]> {
  const out: T[] = [];
  for await (const item of items) out.push(item);
  return out;
}

async function* toAsync<T>(items: T[]) {
  yield* items;
}

const chunks = (...parts: string[]) => toAsync(parts);

describe("readCsv", () => {
  it("handles quotes, escaped quotes, newlines in quotes, CRLF and a BOM", async () => {
    const csv = '﻿a,b,c\r\n1,"x, y","say ""hi"""\r\n2,"line\nbreak",\n\n3';
    expect(await collect(readCsv(chunks(csv)))).toEqual([
      { a: "1", b: "x, y", c: 'say "hi"' },
      { a: "2", b: "line\nbreak", c: "" },
      { a: "3", b: "", c: "" },
    ]);
  });

  it("gives the same rows however the input is chunked", async () => {
    const csv = 'name,club\n"Ødegaard, M.","Arsenal"\r\nKanté,"Al ""Ittihad"""\n';
    const whole = await collect(readCsv(chunks(csv)));
    const byChar = await collect(readCsv(chunks(...csv.split(""))));
    expect(byChar).toEqual(whole);
    expect(whole).toEqual([
      { name: "Ødegaard, M.", club: "Arsenal" },
      { name: "Kanté", club: 'Al "Ittihad"' },
    ]);
  });

  it("rejects a file that ends inside quotes", async () => {
    await expect(collect(readCsv(chunks('a\n"open')))).rejects.toThrow(/quoted field/);
  });
});

describe("nationCode", () => {
  it.each([
    ["France", "fr"],
    ["England", "gb-eng"],
    ["Korea Republic", "kr"],
    ["Côte d'Ivoire", "ci"],
    ["Bosnia and Herzegovina", "ba"],
    ["Türkiye", "tr"],
    ["Congo DR", "cd"],
    ["United States", "us"],
    ["Curacao", "cw"],
  ])("%s → %s", (name, code) => {
    expect(nationCode(name)).toBe(code);
  });

  it("returns undefined for unknown names", () => {
    expect(nationCode("Atlantis")).toBeUndefined();
  });
});

describe("displayName", () => {
  it.each([
    ["L. Messi", "Lionel Andrés Messi Cuccittini", "Lionel Messi"],
    ["K. De Bruyne", "Kevin De Bruyne", "Kevin De Bruyne"],
    ["N. Kanté", "N'Golo Kanté", "N'Golo Kanté"],
    ["Pedri", "Pedro González López", "Pedri"],
    ["H. Son", "손흥민 Son Heung Min", "H. Son"], // first long-name word isn't Latin
    ["J. Bellingham", "Kevin Something", "J. Bellingham"], // initial doesn't match
  ])("%s + %s → %s", (short, long, expected) => {
    expect(displayName(short, long)).toBe(expected);
  });
});

function fcRow(overrides: Partial<CsvRecord> = {}): CsvRecord {
  const row: CsvRecord = Object.fromEntries(REQUIRED_COLUMNS.map((c) => [c, ""]));
  return {
    ...row,
    player_id: "158023",
    fifa_version: "24",
    fifa_update: "2",
    short_name: "L. Messi",
    long_name: "Lionel Andrés Messi Cuccittini",
    player_positions: "CF, CAM, RW",
    overall: "90",
    dob: "1987-06-24",
    league_name: "Major League Soccer",
    club_name: "Inter Miami",
    nationality_name: "Argentina",
    pace: "80",
    shooting: "87",
    passing: "90",
    dribbling: "94",
    defending: "33",
    physic: "64",
    ...overrides,
  };
}

describe("mapRow", () => {
  it("maps an outfield player", () => {
    const result = mapRow(fcRow());
    expect(result).toEqual({
      ok: true,
      player: {
        sourceId: "158023",
        slug: "lionel-messi-158023",
        name: "Lionel Messi",
        nation: "Argentina",
        nationCode: "ar",
        league: "Major League Soccer",
        club: "Inter Miami",
        positions: ["CF", "CAM", "RW"],
        rating: 90,
        stats: { pac: 80, sho: 87, pas: 90, dri: 94, def: 33, phy: 64 },
        price: priceFor(90),
        tags: [],
        dob: "1987-06-24",
        fullName: "Lionel Andrés Messi Cuccittini",
      },
    });
  });

  it("uses keeper stats (DIV/HAN/KIC/REF/SPE/POS) for goalkeepers", () => {
    const result = mapRow(
      fcRow({
        short_name: "M. ter Stegen",
        long_name: "Marc-André ter Stegen",
        player_positions: "GK",
        nationality_name: "Germany",
        pace: "",
        goalkeeping_diving: "88",
        goalkeeping_handling: "85",
        goalkeeping_kicking: "88",
        goalkeeping_reflexes: "90",
        goalkeeping_speed: "",
        movement_sprint_speed: "45",
        goalkeeping_positioning: "86",
      }),
    );
    expect(result.ok && result.player.stats).toEqual({
      pac: 88,
      sho: 85,
      pas: 88,
      dri: 90,
      def: 45,
      phy: 86,
    });
  });

  it.each([
    [{ club_name: "", league_name: "" }, /no club/],
    [{ nationality_name: "Atlantis" }, /unknown nation "Atlantis"/],
    [{ player_positions: "SW" }, /no known position/],
    [{ overall: "" }, /no overall/],
    [{ pace: "" }, /missing face stats/],
  ])("skips %o", (overrides, reason) => {
    const result = mapRow(fcRow(overrides));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toMatch(reason);
  });

  it("lists missing columns", () => {
    expect(missingColumns(["player_id", "overall"])).toContain("short_name");
    expect(missingColumns(Object.keys(fcRow()))).toEqual([]);
  });
});

describe("cardRules", () => {
  it.each([
    [{ rating: 90, age: 36, potential: 90 }, "marble", ["icon"]],
    [{ rating: 85, age: 33, potential: 85 }, "marble", ["icon"]],
    [{ rating: 84, age: 35, potential: 84 }, undefined, []], // old but below the bar
    [{ rating: 79, age: 20, potential: 89 }, "frost", ["future-star"]], // growth 10
    [{ rating: 86, age: 20, potential: 92 }, "frost", ["future-star"]], // growth 6, potential 90+
    [{ rating: 80, age: 21, potential: 87 }, undefined, []], // growth 7, potential < 90
    [{ rating: 75, age: 22, potential: 88 }, undefined, []], // too old to be a future star
    [{ rating: 90 }, undefined, []], // no age in the data
  ])("%o → %s", (input, cardVariant, tags) => {
    expect(cardRules(input)).toEqual({ ...(cardVariant && { cardVariant }), tags });
  });

  it("is applied by mapRow from the age and potential columns", () => {
    const icon = mapRow(fcRow({ age: "36", potential: "90" }));
    expect(icon.ok && icon.player).toMatchObject({ cardVariant: "marble", tags: ["icon"] });
    const tier = mapRow(fcRow({ age: "28", potential: "92" }));
    expect(tier.ok && tier.player.cardVariant).toBeUndefined();
  });
});

describe("pickLatest", () => {
  it("keeps each player's newest update from the newest version only", async () => {
    const rows = [
      fcRow({ player_id: "1", fifa_version: "24", fifa_update: "1", overall: "80" }),
      fcRow({ player_id: "1", fifa_version: "24", fifa_update: "3", overall: "82" }),
      fcRow({ player_id: "1", fifa_version: "23", fifa_update: "9", overall: "85" }),
      fcRow({ player_id: "2", fifa_version: "23", fifa_update: "1", overall: "70" }), // retired
    ];
    const latest = await pickLatest(toAsync(rows));
    expect(latest.map((r) => [r.player_id, r.overall])).toEqual([["1", "82"]]);
  });
});

describe("priceFor", () => {
  it("grows with rating and never drops below 1", () => {
    expect(priceFor(40)).toBe(1);
    expect(priceFor(60)).toBe(10);
    expect(priceFor(80)).toBeLessThan(priceFor(90));
  });
});

describe("TheSportsDB lookup", () => {
  const candidates = [
    { strPlayer: "Lionel Messi", strSport: "Basketball", dateBorn: "1987-06-24", strCutout: "a" },
    { strPlayer: "Other Messi", strSport: "Soccer", dateBorn: "1999-01-01", strCutout: "b" },
    { strPlayer: "Lionel Messi", strSport: "Soccer", dateBorn: "1987-06-24", strCutout: "c" },
  ];

  it("matches a footballer by date of birth", () => {
    expect(matchCandidate(candidates, { dob: "1987-06-24" })?.strCutout).toBe("c");
    expect(matchCandidate(candidates, { dob: "" })).toBeUndefined();
  });

  type FakeResponse = { status?: number; body?: unknown; retryAfter?: string };
  function fakeFetch(responses: Record<string, FakeResponse[]>) {
    return vi.fn(async (url: string | URL | Request) => {
      const query = new URL(String(url)).searchParams.get("p") ?? "";
      const next = responses[query]?.shift() ?? { body: { player: null } };
      const headers = next.retryAfter ? { "retry-after": next.retryAfter } : undefined;
      return new Response(JSON.stringify(next.body ?? {}), { status: next.status ?? 200, headers });
    });
  }

  it("tries the full name, then the display name, and honours Retry-After on a 429", async () => {
    const fetch = fakeFetch({
      Lionel_Andrés_Messi_Cuccittini: [{ body: { player: null } }],
      Lionel_Messi: [{ status: 429, retryAfter: "110" }, { body: { player: candidates } }],
    });
    const sleep = vi.fn(async () => {});
    const client = createSportsDbClient({ apiKey: "123", intervalMs: 0, fetch, sleep });

    const cutout = await client.findCutout({
      name: "Lionel Messi",
      fullName: "Lionel Andrés Messi Cuccittini",
      dob: "1987-06-24",
    });

    expect(cutout).toBe("c");
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledWith(110_000);
  });

  it("returns null when nobody matches", async () => {
    const client = createSportsDbClient({ apiKey: "123", intervalMs: 0, fetch: fakeFetch({}) });
    expect(
      await client.findCutout({ name: "Nobody", fullName: "No Body", dob: "2000-01-01" }),
    ).toBeNull();
  });
});

describe("createImageResolver", () => {
  const player = (slug: string) => {
    const result = mapRow(fcRow());
    if (!result.ok) throw new Error(result.reason);
    return { ...result.player, slug };
  };

  it("uploads each cutout once, reuses the cache and falls back to one silhouette", async () => {
    upload.mockClear();
    const findCutout = vi.fn(async (p: { name: string }) =>
      p.name === "Lionel Messi" ? "https://cutouts.test/messi.png" : null,
    );
    const cache = { cutouts: {}, uploads: {} };
    const resolve = createImageResolver({ findCutout, search: vi.fn() }, cache);

    const messi = player("messi-1");
    const unknown = { ...player("nobody-2"), name: "Nobody" };
    const other = { ...player("nobody-3"), name: "Nobody" };

    expect(await resolve(messi)).toBe(
      "https://res.cloudinary.test/squad-draft/players/messi-1.png",
    );
    expect(await resolve(messi)).toBe(
      "https://res.cloudinary.test/squad-draft/players/messi-1.png",
    );
    const silhouette = "https://res.cloudinary.test/squad-draft/players/_silhouette.png";
    expect(await Promise.all([resolve(unknown), resolve(other)])).toEqual([silhouette, silhouette]);

    expect(findCutout).toHaveBeenCalledTimes(3); // messi once, then from cache
    expect(upload.mock.calls.map(([, options]) => options.public_id)).toEqual([
      "squad-draft/players/messi-1",
      "squad-draft/players/_silhouette",
    ]);
    expect(cache).toMatchObject({
      cutouts: { "messi-1": "https://cutouts.test/messi.png", "nobody-2": null, "nobody-3": null },
      uploads: { "messi-1": { source: "https://cutouts.test/messi.png" } },
      silhouetteUrl: silhouette,
    });
  });

  it("doesn't cache a failed lookup, so the next run retries it", async () => {
    const cache = { cutouts: {}, uploads: {}, silhouetteUrl: "https://res.cloudinary.test/s.png" };
    const findCutout = vi.fn(async () => {
      throw new Error("TheSportsDB 500");
    });
    const resolve = createImageResolver({ findCutout, search: vi.fn() }, cache);

    expect(await resolve(player("flaky-1"))).toBe("https://res.cloudinary.test/s.png");
    expect(cache.cutouts).toEqual({});
  });
});

describe("importPlayers", () => {
  useTestDb();

  const seedPlayer = (overrides: Partial<SeedPlayer> = {}): SeedPlayer => {
    const result = mapRow(fcRow());
    if (!result.ok) throw new Error(result.reason);
    return { ...result.player, ...overrides };
  };

  it("upserts by slug, keeps _id stable and fills searchName and defaults", async () => {
    const resolveImage = vi.fn(async (p: SeedPlayer) => `https://img.test/${p.slug}.png`);
    const messi = seedPlayer();
    const kante = seedPlayer({
      slug: "ngolo-kante-215914",
      name: "N'Golo Kanté",
      sourceId: "215914",
    });

    const first = await importPlayers([messi, kante], { resolveImage, batchSize: 1 });
    expect(first).toEqual({ inserted: 2, updated: 0 });

    const before = await PlayerModel.findOne({ slug: messi.slug }).lean();
    expect(before).toMatchObject({
      name: "Lionel Messi",
      searchName: "lionel messi",
      imageUrl: `https://img.test/${messi.slug}.png`,
      tags: [],
    });
    expect((await PlayerModel.findOne({ slug: kante.slug }).lean())?.searchName).toBe(
      "ngolo kante",
    );

    const second = await importPlayers([{ ...messi, rating: 91 }, kante], { resolveImage });
    expect(second).toEqual({ inserted: 0, updated: 2 });
    const after = await PlayerModel.findOne({ slug: messi.slug }).lean();
    expect(after?._id.equals(before?._id)).toBe(true);
    expect(after?.rating).toBe(91);
  });

  it("stores card rules and drops a variant the player no longer earns", async () => {
    const resolveImage = async () => "https://img.test/x.png";
    const icon = seedPlayer({ cardVariant: "marble", tags: ["icon"] });
    await importPlayers([icon], { resolveImage });
    expect(await PlayerModel.findOne({ slug: icon.slug }).lean()).toMatchObject({
      cardVariant: "marble",
      tags: ["icon"],
    });

    await importPlayers([seedPlayer()], { resolveImage });
    const after = await PlayerModel.findOne({ slug: icon.slug }).lean();
    expect(after?.cardVariant).toBeUndefined();
    expect(after?.tags).toEqual([]);
  });

  it("re-applies card rules alone with applyCardRules (--cards-only)", async () => {
    const messi = seedPlayer();
    await importPlayers([messi], { resolveImage: async () => "https://img.test/m.png" });

    const result = await applyCardRules([
      { ...messi, rating: 1, cardVariant: "marble", tags: ["icon"] },
      seedPlayer({ slug: "not-seeded-1" }),
    ]);
    expect(result).toEqual({ matched: 1, modified: 1 });
    const stored = await PlayerModel.findOne({ slug: messi.slug }).lean();
    expect(stored).toMatchObject({ cardVariant: "marble", tags: ["icon"], rating: 90 });
    expect(stored?.imageUrl).toBe("https://img.test/m.png");
    expect(await PlayerModel.countDocuments()).toBe(1);
  });

  it("rejects invalid players before writing anything in the batch", async () => {
    const resolveImage = async () => "https://img.test/x.png";
    await expect(
      importPlayers([seedPlayer(), seedPlayer({ slug: "bad-1", rating: 120 })], { resolveImage }),
    ).rejects.toThrow(/rating/);
    expect(await PlayerModel.countDocuments()).toBe(0);
  });
});
