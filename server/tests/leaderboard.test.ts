import type { Redis } from "ioredis";
import { Types } from "mongoose";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { createCache, type CacheStore } from "../src/lib/cache.js";
import { LikeModel } from "../src/modules/community/like.model.js";
import { WEEK_MS } from "../src/modules/leaderboard/leaderboard.constants.js";
import { competitionRanks } from "../src/modules/leaderboard/leaderboard.service.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { SquadModel } from "../src/modules/squads/squad.model.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();
const app = createApp({ rateLimit: false });
const api = "/api/v1/leaderboard";

let owner: Types.ObjectId;
let fans: Types.ObjectId[];
let striker: Types.ObjectId;

beforeEach(async () => {
  const [alice, ...others] = await UserModel.create(
    ["Alice", "Bob", "Carol", "Dan"].map((name) => ({
      name,
      email: `${name.toLowerCase()}@example.com`,
    })),
  );
  owner = alice!._id;
  fans = others.map((user) => user._id);
  const player = await PlayerModel.create({
    slug: "kylian-mbappe",
    name: "Kylian Mbappe",
    nation: "France",
    nationCode: "fr",
    league: "Ligue 1",
    club: "Test FC",
    positions: ["ST"],
    rating: 91,
    stats: { pac: 90, sho: 90, pas: 80, dri: 90, def: 40, phy: 75 },
    price: 10,
    imageUrl: "https://example.com/p.png",
  });
  striker = player._id;
});

interface SquadOptions {
  name: string;
  ovr?: number;
  chemistry?: number;
  likesCount?: number;
  visibility?: "public" | "private";
  empty?: boolean;
  ageMs?: number;
}

async function makeSquad({
  ageMs = 0,
  empty = false,
  visibility = "public",
  ...rest
}: SquadOptions) {
  const squad = await SquadModel.create({
    owner,
    formation: "4-3-3",
    visibility,
    slots: empty ? [] : [{ slotId: "st", player: striker }],
    ...rest,
  });
  if (ageMs > 0) {
    // Timestamps are set by Mongoose on create; backdate through the driver.
    await SquadModel.collection.updateOne(
      { _id: squad._id },
      { $set: { createdAt: new Date(Date.now() - ageMs) } },
    );
  }
  return squad._id;
}

/** Likes straight into the collection so they can be dated in the past. */
async function addLikes(squad: Types.ObjectId, count: number, ageMs = 0) {
  await LikeModel.collection.insertMany(
    fans.slice(0, count).map((user) => ({
      squad,
      user,
      createdAt: new Date(Date.now() - ageMs),
    })),
  );
}

const names = (res: request.Response) =>
  (res.body.data as { squad: { name: string } }[]).map((entry) => entry.squad.name);

describe("GET /leaderboard", () => {
  it("defaults to this week's likes and is open signed out", async () => {
    const res = await request(app).get(api);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.meta).toMatchObject({ period: "week", sort: "likes", limit: 20 });
    expect(Date.parse(res.body.meta.generatedAt)).not.toBeNaN();
  });

  it("weekly likes count only likes from the last 7 days, on squads still on show", async () => {
    const hot = await makeSquad({ name: "Hot", likesCount: 1 });
    const old = await makeSquad({ name: "Old favourite", likesCount: 3 });
    const hidden = await makeSquad({ name: "Hidden", visibility: "private", likesCount: 3 });
    const bare = await makeSquad({ name: "Bare", empty: true, likesCount: 3 });
    await addLikes(hot, 2);
    await addLikes(old, 3, WEEK_MS + 60_000); // liked a long time ago
    await addLikes(hidden, 3);
    await addLikes(bare, 3);

    const res = await request(app).get(api).query({ period: "week", sort: "likes" });
    expect(res.status).toBe(200);
    expect(names(res)).toEqual(["Hot"]);
    expect(res.body.data[0]).toMatchObject({ rank: 1, score: 2 });
  });

  it("all-time likes use the like count and skip unliked squads", async () => {
    await makeSquad({ name: "Two", likesCount: 2, ovr: 70 });
    await makeSquad({ name: "Five", likesCount: 5, ageMs: 30 * 24 * 3600 * 1000 });
    await makeSquad({ name: "Two, better", likesCount: 2, ovr: 80 });
    await makeSquad({ name: "None", likesCount: 0 });

    const res = await request(app).get(api).query({ period: "all", sort: "likes" });
    expect(names(res)).toEqual(["Five", "Two, better", "Two"]);
    expect(res.body.data.map((e: { rank: number }) => e.rank)).toEqual([1, 2, 2]);
    expect(res.body.data.map((e: { score: number }) => e.score)).toEqual([5, 2, 2]);
  });

  it("ranks by OVR with chemistry as the tie-break; `week` keeps recent squads only", async () => {
    await makeSquad({ name: "A", ovr: 85, chemistry: 20 });
    await makeSquad({ name: "B", ovr: 85, chemistry: 30 });
    await makeSquad({ name: "C", ovr: 80 });
    await makeSquad({ name: "Veteran", ovr: 90, ageMs: WEEK_MS + 60_000 });
    await makeSquad({ name: "Private", ovr: 99, visibility: "private" });

    const week = await request(app).get(api).query({ period: "week", sort: "ovr" });
    expect(names(week)).toEqual(["B", "A", "C"]);
    expect(week.body.data.map((e: { rank: number }) => e.rank)).toEqual([1, 1, 3]);

    const all = await request(app).get(api).query({ period: "all", sort: "ovr", limit: 2 });
    expect(names(all)).toEqual(["Veteran", "B"]);
    expect(all.body.meta.limit).toBe(2);
  });

  it("ranks by chemistry", async () => {
    await makeSquad({ name: "Low", chemistry: 10 });
    await makeSquad({ name: "High", chemistry: 33 });
    const res = await request(app).get(api).query({ period: "all", sort: "chemistry" });
    expect(names(res)).toEqual(["High", "Low"]);
    expect(res.body.data[0].score).toBe(33);
  });

  it("returns squads like the feed: players populated, owner without email", async () => {
    await makeSquad({ name: "Full", ovr: 91 });
    const res = await request(app).get(api).query({ sort: "ovr" });
    const { squad } = res.body.data[0];
    expect(squad.id).toEqual(expect.any(String));
    expect(squad._id).toBeUndefined();
    expect(squad.slots[0].player).toMatchObject({ name: "Kylian Mbappe", rating: 91 });
    expect(squad.owner).toEqual({ id: owner.toHexString(), name: "Alice", avatar: "" });
  });

  it("rejects an unknown period, sort or limit", async () => {
    for (const query of [{ period: "month" }, { sort: "goals" }, { limit: 0 }, { limit: 51 }]) {
      const res = await request(app).get(api).query(query);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("serves a board from the cache until it expires", async () => {
    const values = new Map<string, string>();
    const store = {
      get: vi.fn(async (key: string) => values.get(key) ?? null),
      set: vi.fn(async (key: string, value: string) => void values.set(key, value)),
    };
    const cached = createApp({ rateLimit: false, redis: store as unknown as Redis });

    await makeSquad({ name: "First", ovr: 80 });
    const first = await request(cached).get(api).query({ sort: "ovr" });
    expect(names(first)).toEqual(["First"]);
    expect(store.set).toHaveBeenCalledWith(
      "leaderboard:v1:week:ovr:20",
      expect.any(String),
      "EX",
      60,
    );

    await makeSquad({ name: "Second", ovr: 90 });
    const second = await request(cached).get(api).query({ sort: "ovr" });
    expect(names(second)).toEqual(["First"]); // still the cached board
    expect(second.body.meta.generatedAt).toBe(first.body.meta.generatedAt);

    values.clear(); // the TTL runs out
    expect(names(await request(cached).get(api).query({ sort: "ovr" }))).toEqual([
      "Second",
      "First",
    ]);
  });
});

describe("competitionRanks", () => {
  it("shares ranks on ties and skips after them", () => {
    expect(competitionRanks([])).toEqual([]);
    expect(competitionRanks([9, 7, 7, 5, 5, 5, 1])).toEqual([1, 2, 2, 4, 4, 4, 7]);
  });
});

describe("createCache", () => {
  it("loads every time without a store", async () => {
    const load = vi.fn(async () => ({ n: 1 }));
    const cache = createCache();
    await cache.wrap("k", 60, load);
    await cache.wrap("k", 60, load);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("falls back to loading when the store is down", async () => {
    const down: CacheStore = {
      get: () => Promise.reject(new Error("Connection is closed")),
      set: () => Promise.reject(new Error("Connection is closed")),
    };
    await expect(createCache(down).wrap("k", 60, async () => "fresh")).resolves.toBe("fresh");
  });
});
