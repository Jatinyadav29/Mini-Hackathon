import { Types } from "mongoose";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { IN_FORM_TAG, isInForm } from "../src/modules/players/inForm.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();
const app = createApp();

const stats = { pac: 80, sho: 80, pas: 80, dri: 80, def: 80, phy: 80 };

function player(name: string, overrides: Record<string, unknown> = {}) {
  return {
    slug: name.toLowerCase().replace(/[^a-z]+/g, "-"),
    name,
    nation: "France",
    nationCode: "fr",
    league: "Ligue 1",
    club: "Test FC",
    positions: ["CM"],
    rating: 80,
    stats,
    price: 100,
    imageUrl: "https://example.com/p.png",
    ...overrides,
  };
}

/** Seeds through insertMany, which must also fill `searchName`. */
async function seed() {
  await PlayerModel.insertMany([
    player("Kylian Mbappé", { positions: ["ST", "LW"], rating: 91, league: "LaLiga" }),
    player("Martin Ødegaard", { positions: ["CAM", "CM"], rating: 89, nation: "Norway" }),
    player("N'Golo Kanté", { positions: ["CDM", "CM"], rating: 85 }),
    player("Virgil van Dijk", { positions: ["CB", "RB"], rating: 89, nation: "Netherlands" }),
    player("Mike Maignan", { positions: ["GK"], rating: 87 }),
    player("Theo Hernández", { positions: ["LB", "LM"], rating: 85 }),
  ]);
}

const list = (query: Record<string, string | number> = {}) =>
  request(app).get("/api/v1/players").query(query);

const names = (res: request.Response) => (res.body.data as { name: string }[]).map((p) => p.name);

describe("GET /players", () => {
  it("lists players best first, without internal fields", async () => {
    await seed();
    const res = await list();

    expect(res.status).toBe(200);
    expect(names(res)).toEqual([
      "Kylian Mbappé",
      // Equal ratings fall back to newest _id first.
      "Virgil van Dijk",
      "Martin Ødegaard",
      "Mike Maignan",
      "Theo Hernández",
      "N'Golo Kanté",
    ]);
    expect(res.body.meta).toEqual({ nextCursor: null, limit: 24 });
    expect(res.body.data[0]).toHaveProperty("id");
    expect(res.body.data[0]).not.toHaveProperty("_id");
    expect(res.body.data[0]).not.toHaveProperty("searchName");
  });

  it("adds this week's in-form tag to responses without storing it", async () => {
    // 40 random ids + one picked to be in form this week, so both cases always run.
    const ids = Array.from({ length: 40 }, () => new Types.ObjectId());
    let lucky = new Types.ObjectId();
    while (!isInForm(lucky.toHexString())) lucky = new Types.ObjectId();
    const docs = await PlayerModel.insertMany(
      [...ids, lucky].map((_id, i) =>
        player(`Player ${i}`, { _id, slug: `player-${i}`, tags: ["icon"] }),
      ),
    );
    const res = await list({ limit: 100 });
    const tagsById = new Map(
      (res.body.data as { id: string; tags: string[] }[]).map((p) => [p.id, p.tags]),
    );
    for (const doc of docs) {
      const expected = isInForm(doc.id as string) ? ["icon", IN_FORM_TAG] : ["icon"];
      expect(tagsById.get(doc.id as string)).toEqual(expected);
    }
    expect(await PlayerModel.countDocuments({ tags: IN_FORM_TAG })).toBe(0);
  });

  it("returns an empty page when nothing matches", async () => {
    const res = await list({ nation: "Atlantis" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: [], meta: { nextCursor: null, limit: 24 } });
  });

  it("filters by detailed position against any of a player's positions", async () => {
    await seed();
    expect(names(await list({ position: "CM" }))).toEqual(["Martin Ødegaard", "N'Golo Kanté"]);
  });

  it("filters by position group, once per player even with several matching positions", async () => {
    await seed();
    expect(names(await list({ position: "DEF" }))).toEqual(["Virgil van Dijk", "Theo Hernández"]);
    expect(names(await list({ position: "GK" }))).toEqual(["Mike Maignan"]);
  });

  it("filters by nation, league and rating range together", async () => {
    await seed();
    expect(names(await list({ nation: "France", minRating: 86 }))).toEqual([
      "Kylian Mbappé",
      "Mike Maignan",
    ]);
    expect(names(await list({ league: "Ligue 1", minRating: 85, maxRating: 85 }))).toEqual([
      "Theo Hernández",
      "N'Golo Kanté",
    ]);
  });

  it("filters by price for budget mode", async () => {
    await PlayerModel.insertMany([
      player("Cheap One", { price: 40, rating: 78 }),
      player("Mid One", { price: 108, rating: 85 }),
      player("Star One", { price: 191, rating: 91 }),
    ]);
    expect(names(await list({ maxPrice: 108 }))).toEqual(["Mid One", "Cheap One"]);
    expect(names(await list({ maxPrice: 39 }))).toEqual([]);
    expect((await list({ maxPrice: -1 })).status).toBe(400);
  });

  it("searches word starts, ignoring case, accents and apostrophes", async () => {
    await seed();
    expect(names(await list({ q: "mbappe" }))).toEqual(["Kylian Mbappé"]);
    expect(names(await list({ q: "ODEG" }))).toEqual(["Martin Ødegaard"]);
    expect(names(await list({ q: "ngolo" }))).toEqual(["N'Golo Kanté"]);
    expect(names(await list({ q: "van d" }))).toEqual(["Virgil van Dijk"]);
    expect(names(await list({ q: "ppe" }))).toEqual([]); // mid-word doesn't match
  });

  it("treats empty params as no filter", async () => {
    await seed();
    const res = await list({ nation: "", q: "", position: "", cursor: "" });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(6);
  });

  it("pages through everything with the cursor, with no gaps or repeats", async () => {
    await seed();
    const seen: string[] = [];
    let cursor: string | null = null;
    let pages = 0;

    do {
      const res: request.Response = await list({ limit: 2, ...(cursor && { cursor }) });
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(2);
      seen.push(...names(res));
      cursor = res.body.meta.nextCursor;
      pages += 1;
    } while (cursor);

    expect(pages).toBe(3);
    expect(seen).toEqual(names(await list()));
  });

  it("keeps filters across pages", async () => {
    await seed();
    const first = await list({ nation: "France", limit: 1 });
    const second = await list({ nation: "France", limit: 1, cursor: first.body.meta.nextCursor });

    expect(names(first)).toEqual(["Kylian Mbappé"]);
    expect(names(second)).toEqual(["Mike Maignan"]);
  });

  it("rejects bad params with 400 VALIDATION_ERROR", async () => {
    const res = await list({
      position: "WINGER",
      minRating: 90,
      maxRating: 80,
      limit: 500,
      cursor: "not-a-cursor",
      q: "!!!",
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.details.map((d: { path: string }) => d.path).sort()).toEqual([
      "query.cursor",
      "query.limit",
      "query.position",
      "query.q",
    ]);
  });

  it("checks the rating range once the fields are valid", async () => {
    const res = await list({ minRating: 90, maxRating: 80 });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual([
      { path: "query.minRating", message: "minRating must be ≤ maxRating" },
    ]);
  });
});

describe("GET /players/:id", () => {
  it("returns one player", async () => {
    await seed();
    const kante = await PlayerModel.findOne({ slug: "n-golo-kant-" });
    const res = await request(app).get(`/api/v1/players/${kante?.id}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ id: kante?.id, name: "N'Golo Kanté", rating: 85 });
    expect(res.body.data).not.toHaveProperty("searchName");
  });

  it("404s for an unknown id and 400s for a malformed one", async () => {
    const missing = await request(app).get(`/api/v1/players/${new Types.ObjectId().toString()}`);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe("NOT_FOUND");

    const malformed = await request(app).get("/api/v1/players/not-an-id");
    expect(malformed.status).toBe(400);
    expect(malformed.body.error.code).toBe("INVALID_ID");
  });
});
