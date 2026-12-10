import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { signAccessToken } from "../src/modules/auth/accessToken.js";
import { MatchModel } from "../src/modules/matches/match.model.js";
import { simulateMatch } from "../src/modules/matches/simulate.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { FORMATION_SLOTS } from "../src/modules/squads/squad.constants.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();
const app = createApp({ rateLimit: false });
const api = "/api/v1/matches";

type User = { id: string; auth: string };

async function makeUser(name: string): Promise<User> {
  const user = await UserModel.create({ name, email: `${name.toLowerCase()}@example.com` });
  return { id: user.id as string, auth: `Bearer ${signAccessToken(user.id as string)}` };
}

const SLOTS = FORMATION_SLOTS["4-3-3"];
let alice: User;
let bob: User;
let carol: User;
/** Two full sets of 4-3-3 players: a stronger one and a weaker one. */
let strong: string[];
let weak: string[];

async function makePlayers(prefix: string, rating: number) {
  const players = await PlayerModel.insertMany(
    SLOTS.map((slot, i) => ({
      slug: `${prefix}-${i}`,
      name: `${prefix} ${slot.id}`,
      nation: "France",
      nationCode: "fr",
      league: "Ligue 1",
      club: `${prefix} FC`,
      positions: [slot.position],
      rating,
      stats: { pac: rating, sho: rating, pas: rating, dri: rating, def: rating, phy: rating },
      price: 50,
      imageUrl: "https://example.com/p.png",
    })),
  );
  return players.map((p) => p.id as string);
}

beforeEach(async () => {
  [alice, bob, carol] = await Promise.all([makeUser("Alice"), makeUser("Bob"), makeUser("Carol")]);
  [strong, weak] = await Promise.all([makePlayers("strong", 86), makePlayers("weak", 70)]);
});

async function makeSquad(
  owner: User,
  { visibility = "public", players = strong, size = 11, name = "XI" } = {},
): Promise<string> {
  const res = await request(app)
    .post("/api/v1/squads")
    .set("Authorization", owner.auth)
    .send({
      name,
      formation: "4-3-3",
      visibility,
      ...(size === 11 && { captainSlot: "st" }),
      slots: SLOTS.slice(0, size).map((slot, i) => ({ slotId: slot.id, player: players[i] })),
    });
  expect(res.status).toBe(201);
  return res.body.data.id as string;
}

const play = (user: User, body: object) =>
  request(app).post(api).set("Authorization", user.auth).send(body);

describe("POST /matches", () => {
  it("plays two squads, stores the match and returns the full report", async () => {
    const home = await makeSquad(alice, { name: "Alice XI" });
    const away = await makeSquad(bob, { name: "Bob XI", players: weak });

    const res = await play(alice, { home, away });
    expect(res.status).toBe(201);
    const match = res.body.data;
    expect(match.home).toMatchObject({
      squad: home,
      name: "Alice XI",
      formation: "4-3-3",
      ovr: 86,
    });
    expect(match.home.owner).toMatchObject({ id: alice.id, name: "Alice" });
    expect(match.away).toMatchObject({ squad: away, name: "Bob XI", ovr: 70 });
    expect(match.visibility).toBe("public");
    expect(match.home.lineup).toHaveLength(11);
    expect(match.home.lineup[0]).toMatchObject({ slotId: "gk", position: "GK" });
    expect(match.home.lineup[0].player.name).toBe("strong gk");
    expect(match.home.lineup[0].rating).toBeGreaterThanOrEqual(3);
    expect(match.home.captainSlot).toBe("st");
    const goals = match.events.filter((e: { type: string; side: string }) => e.type === "goal");
    expect(goals.filter((e: { side: string }) => e.side === "home")).toHaveLength(
      match.home.stats.goals,
    );
    expect(match.home.stats.possession + match.away.stats.possession).toBe(100);
    expect(match).not.toHaveProperty("seed", undefined);
    expect(await MatchModel.countDocuments()).toBe(1);
  });

  it("is reproducible from the stored seed", async () => {
    const home = await makeSquad(alice);
    const away = await makeSquad(bob, { players: weak });
    const { body } = await play(alice, { home, away });
    const stored = (await MatchModel.findById(body.data.id))!;
    const players = await PlayerModel.find().lean();
    const byId = new Map(players.map((p) => [p._id.toHexString(), p]));
    const team = (side: "home" | "away") => ({
      chemistry: stored[side].chemistry,
      slots: stored[side].lineup.map((l) => {
        const p = byId.get(l.player.toHexString())!;
        return {
          slotId: l.slotId,
          position: l.position,
          player: {
            id: p._id.toHexString(),
            positions: p.positions,
            rating: p.rating,
            stats: p.stats,
          },
        };
      }),
    });
    const again = simulateMatch(team("home"), team("away"), stored.seed);
    expect(again.stats.home).toEqual(body.data.home.stats);
    expect(again.stats.away).toEqual(body.data.away.stats);
  });

  it("plays one of your squads against another of yours, private matches stay private", async () => {
    const home = await makeSquad(alice, { visibility: "private" });
    const away = await makeSquad(alice, { players: weak });
    const res = await play(alice, { home, away });
    expect(res.status).toBe(201);
    expect(res.body.data.visibility).toBe("private");

    const id = res.body.data.id as string;
    expect((await request(app).get(`${api}/${id}`).set("Authorization", alice.auth)).status).toBe(
      200,
    );
    expect((await request(app).get(`${api}/${id}`).set("Authorization", bob.auth)).status).toBe(
      404,
    );
    expect((await request(app).get(`${api}/${id}`)).status).toBe(404);
  });

  it("opens public matches signed out", async () => {
    const home = await makeSquad(alice);
    const away = await makeSquad(bob);
    const { body } = await play(alice, { home, away });
    const res = await request(app).get(`${api}/${body.data.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.away.lineup[0].player.name).toBe("strong gk");
    expect(res.body.data.home.owner).not.toHaveProperty("email");
  });

  it("only plays with your own squad, against one you can see", async () => {
    const bobsPublic = await makeSquad(bob);
    const bobsPrivate = await makeSquad(bob, { visibility: "private" });
    const mine = await makeSquad(alice);

    expect((await play(alice, { home: bobsPublic, away: mine })).status).toBe(403);
    expect((await play(alice, { home: bobsPrivate, away: mine })).status).toBe(404);
    expect((await play(alice, { home: mine, away: bobsPrivate })).status).toBe(404);
    const same = await play(alice, { home: mine, away: mine });
    expect(same.status).toBe(400);
    expect(same.body.error.details[0].path).toBe("body.away");
    expect((await request(app).post(api).send({ home: mine, away: bobsPublic })).status).toBe(401);
  });

  it("needs a full XI on both sides", async () => {
    const full = await makeSquad(alice);
    const short = await makeSquad(alice, { size: 10 });
    const bobsShort = await makeSquad(bob, { size: 7 });

    const home = await play(alice, { home: short, away: full });
    expect(home.status).toBe(400);
    expect(home.body.error).toMatchObject({ code: "SQUAD_INCOMPLETE", details: { side: "home" } });
    const away = await play(alice, { home: full, away: bobsShort });
    expect(away.body.error).toMatchObject({ code: "SQUAD_INCOMPLETE", details: { side: "away" } });
  });

  it("validates the body", async () => {
    const res = await play(alice, { home: "nope", away: 12 });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("finds a random opponent: someone else's public full squad, near your OVR first", async () => {
    const mine = await makeSquad(alice); // 86
    await makeSquad(alice, { players: weak, name: "My other" }); // own: never picked
    await makeSquad(bob, { players: weak, name: "Far" }); // 70
    await makeSquad(bob, { name: "Hidden", visibility: "private" });
    await makeSquad(carol, { name: "Short", size: 10 });

    expect((await play(alice, { home: mine, away: "random" })).body.data.away.name).toBe("Far");

    const near = await makeSquad(carol, { name: "Near" }); // 86
    for (let i = 0; i < 4; i++) {
      const { body } = await play(alice, { home: mine, away: "random" });
      expect(body.data.away.squad).toBe(near);
    }
  });

  it("says so when there is no random opponent", async () => {
    const mine = await makeSquad(alice);
    const res = await play(alice, { home: mine, away: "random" });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NO_OPPONENT");
  });

  it("keeps the report when a squad changes or is deleted", async () => {
    const home = await makeSquad(alice, { name: "Before" });
    const away = await makeSquad(bob);
    const { body } = await play(alice, { home, away });
    await request(app)
      .patch(`/api/v1/squads/${home}`)
      .set("Authorization", alice.auth)
      .send({ name: "After" });
    await request(app).delete(`/api/v1/squads/${away}`).set("Authorization", bob.auth);

    const res = await request(app).get(`${api}/${body.data.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.home.name).toBe("Before");
    expect(res.body.data.away.lineup).toHaveLength(11);
  });
});

describe("GET /matches/me", () => {
  it("lists the caller's matches newest first, without lineups or events", async () => {
    const home = await makeSquad(alice);
    const away = await makeSquad(bob, { players: weak, name: "First" });
    const other = await makeSquad(bob, { name: "Second" });
    await play(alice, { home, away });
    await play(alice, { home, away: other });
    await play(bob, { home: other, away });

    const res = await request(app).get(`${api}/me`).set("Authorization", alice.auth);
    expect(res.status).toBe(200);
    expect(res.body.data.map((m: { away: { name: string } }) => m.away.name)).toEqual([
      "Second",
      "First",
    ]);
    expect(res.body.data[0]).not.toHaveProperty("events");
    expect(res.body.data[0].home).not.toHaveProperty("lineup");
    expect(res.body.data[0].home.stats).toHaveProperty("goals");
    expect((await request(app).get(`${api}/me`)).status).toBe(401);
  });
});

describe("GET /matches/:id", () => {
  it("404s an unknown id and 400s a malformed one", async () => {
    expect((await request(app).get(`${api}/${"a".repeat(24)}`)).status).toBe(404);
    expect((await request(app).get(`${api}/nope`)).status).toBe(400);
  });
});
