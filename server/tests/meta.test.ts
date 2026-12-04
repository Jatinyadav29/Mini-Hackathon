import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();
const app = createApp();

const stats = { pac: 80, sho: 80, pas: 80, dri: 80, def: 80, phy: 80 };
let n = 0;
const player = (nation: string, nationCode: string, league: string) => ({
  slug: `p-${++n}`,
  name: `Player ${n}`,
  nation,
  nationCode,
  league,
  club: "Test FC",
  positions: ["CM"],
  rating: 80,
  stats,
  price: 100,
  imageUrl: "https://example.com/p.png",
});

async function seed() {
  await PlayerModel.insertMany([
    player("Spain", "es", "LaLiga"),
    player("France", "fr", "LaLiga"),
    player("France", "fr", "Ligue 1"),
    player("England", "gb-eng", "Premier League"),
  ]);
}

describe("GET /meta", () => {
  it("lists nations A–Z with code and count", async () => {
    await seed();
    const res = await request(app).get("/api/v1/meta/nations");
    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toBe("public, max-age=600");
    expect(res.body.data).toEqual([
      { name: "England", code: "gb-eng", count: 1 },
      { name: "France", code: "fr", count: 2 },
      { name: "Spain", code: "es", count: 1 },
    ]);
  });

  it("lists leagues A–Z with count", async () => {
    await seed();
    const res = await request(app).get("/api/v1/meta/leagues");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([
      { name: "LaLiga", count: 2 },
      { name: "Ligue 1", count: 1 },
      { name: "Premier League", count: 1 },
    ]);
  });

  it("returns empty lists with no players", async () => {
    const res = await request(app).get("/api/v1/meta/leagues");
    expect(res.body.data).toEqual([]);
  });
});
