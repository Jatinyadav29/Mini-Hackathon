import { Types } from "mongoose";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { signAccessToken } from "../src/modules/auth/accessToken.js";
import type { Position } from "../src/modules/players/player.constants.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { MAX_SQUADS_PER_USER } from "../src/modules/squads/squad.constants.js";
import { SquadModel } from "../src/modules/squads/squad.model.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();
const app = createApp({ rateLimit: false });
const api = "/api/v1/squads";

const stats = { pac: 80, sho: 80, pas: 80, dri: 80, def: 80, phy: 80 };

async function makeUser(name: string) {
  const user = await UserModel.create({ name, email: `${name.toLowerCase()}@example.com` });
  return { id: user.id as string, auth: `Bearer ${signAccessToken(user.id as string)}` };
}

async function makePlayer(
  name: string,
  rating: number,
  positions: Position[] = ["ST"],
  price = 10,
) {
  const player = await PlayerModel.create({
    slug: name.toLowerCase().replace(/ /g, "-"),
    name,
    nation: "France",
    nationCode: "fr",
    league: "Ligue 1",
    club: "Test FC",
    positions,
    rating,
    stats,
    price,
    imageUrl: "https://example.com/p.png",
  });
  return player.id as string;
}

let alice: Awaited<ReturnType<typeof makeUser>>;
let bob: Awaited<ReturnType<typeof makeUser>>;
let striker: string;
let keeper: string;

beforeEach(async () => {
  alice = await makeUser("Alice");
  bob = await makeUser("Bob");
  striker = await makePlayer("Kylian Mbappe", 91);
  keeper = await makePlayer("Mike Maignan", 86, ["GK"]);
});

const squadBody = (overrides: Record<string, unknown> = {}) => ({
  name: "My XI",
  formation: "4-3-3",
  slots: [
    { slotId: "st", player: striker },
    { slotId: "gk", player: keeper },
  ],
  ...overrides,
});

async function createSquad(auth = alice.auth, overrides: Record<string, unknown> = {}) {
  const res = await request(app).post(api).set("Authorization", auth).send(squadBody(overrides));
  expect(res.status).toBe(201);
  return res.body.data as { id: string; [key: string]: unknown };
}

describe("POST /squads", () => {
  it("creates a private free-mode squad with populated players and a computed OVR", async () => {
    const squad = await createSquad();

    expect(squad).toMatchObject({
      name: "My XI",
      formation: "4-3-3",
      visibility: "private",
      mode: "free",
      ovr: 89, // round((91 + 86) / 2)
      chemistry: 2, // both in position, no link between gk and st: 1 each
      likesCount: 0,
      owner: { id: alice.id, name: "Alice" },
      slots: [
        { slotId: "st", player: { id: striker, name: "Kylian Mbappe", rating: 91 } },
        { slotId: "gk", player: { id: keeper, name: "Mike Maignan" } },
      ],
    });
    expect(squad.owner).not.toHaveProperty("email");
    const slots = squad.slots as { player: Record<string, unknown> }[];
    expect(slots[0]?.player).not.toHaveProperty("searchName");
  });

  it("defaults to the auto card theme with no captain", async () => {
    const squad = await createSquad();
    expect(squad.cardTheme).toBe("auto");
    expect(squad).not.toHaveProperty("captainSlot");
  });

  it("stores a card theme and a captain in a filled slot", async () => {
    const squad = await createSquad(alice.auth, { cardTheme: "nation", captainSlot: "st" });
    expect(squad).toMatchObject({ cardTheme: "nation", captainSlot: "st" });
  });

  it.each([
    [{ captainSlot: "lw" }, "body.captainSlot"], // an empty slot
    [{ cardTheme: "halftone" }, "body.cardTheme"], // reserved for the captain
    [{ cardTheme: "gold" }, "body.cardTheme"],
  ])("rejects %o", async (overrides, path) => {
    const res = await request(app)
      .post(api)
      .set("Authorization", alice.auth)
      .send(squadBody(overrides));
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d: { path: string }) => d.path)).toContain(path);
  });

  it("allows an empty squad", async () => {
    const squad = await createSquad(alice.auth, { slots: [] });
    expect(squad).toMatchObject({ slots: [], ovr: 0, chemistry: 0 });
  });

  it("computes chemistry from links between neighbouring slots", async () => {
    const lcb = await makePlayer("Left Back Half", 80, ["CB"]);
    const rcb = await makePlayer("Right Back Half", 80, ["CB"]);
    const squad = await createSquad(alice.auth, {
      slots: [
        { slotId: "gk", player: keeper },
        { slotId: "lcb", player: lcb },
        { slotId: "rcb", player: rcb },
        { slotId: "st", player: striker },
      ],
    });
    // Same nation, league and club: gk-lcb, gk-rcb, lcb-rcb are 3s. gk averages 3 over 2
    // neighbours (3 chem); each CB has 6 over 4 neighbours = 1.5 (3 chem); st has none (1).
    expect(squad).toMatchObject({ chemistry: 10 });
  });

  it("requires a signed-in user", async () => {
    const res = await request(app).post(api).send(squadBody());
    expect(res.status).toBe(401);
  });

  it.each([
    ["server-owned fields", { ovr: 99 }, "body"],
    ["an unknown formation", { formation: "5-5-0" }, "body.formation"],
    ["a blank name", { name: "  " }, "body.name"],
    [
      "a slot used twice",
      {
        slots: [
          { slotId: "st", player: new Types.ObjectId().toHexString() },
          { slotId: "st", player: new Types.ObjectId().toHexString() },
        ],
      },
      "body.slots.1.slotId",
    ],
    ["a malformed player id", { slots: [{ slotId: "st", player: "nope" }] }, "body.slots.0.player"],
  ])("rejects %s", async (_label, overrides, path) => {
    const res = await request(app)
      .post(api)
      .set("Authorization", alice.auth)
      .send(squadBody(overrides));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.details.map((d: { path: string }) => d.path)).toContain(path);
  });

  it("rejects the same player twice", async () => {
    const res = await request(app)
      .post(api)
      .set("Authorization", alice.auth)
      .send(
        squadBody({
          slots: [
            { slotId: "st", player: striker },
            { slotId: "lw", player: striker },
          ],
        }),
      );
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual([
      { path: "body.slots.1.player", message: "Player picked twice" },
    ]);
  });

  it("rejects a slot that isn't in the formation", async () => {
    const res = await request(app)
      .post(api)
      .set("Authorization", alice.auth)
      .send(squadBody({ formation: "4-4-2", slots: [{ slotId: "st", player: striker }] }));
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual([
      { path: "body.slots.0.slotId", message: '"st" is not a slot in 4-4-2' },
    ]);
  });

  it("rejects a player that doesn't exist", async () => {
    const ghost = new Types.ObjectId().toHexString();
    const res = await request(app)
      .post(api)
      .set("Authorization", alice.auth)
      .send(
        squadBody({
          slots: [
            { slotId: "st", player: striker },
            { slotId: "gk", player: ghost },
          ],
        }),
      );
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual([
      { path: "body.slots.1.player", message: "Player not found" },
    ]);
  });

  it("allows only one concurrent save at the cap and reuses deleted slots", async () => {
    const legacy = await SquadModel.insertMany(
      Array.from({ length: MAX_SQUADS_PER_USER - 1 }, (_, i) => ({
        owner: alice.id,
        name: `Legacy ${i}`,
        formation: "4-3-3",
      })),
    );
    const save = () => request(app).post(api).set("Authorization", alice.auth).send(squadBody());
    const results = await Promise.all([save(), save()]);
    expect(results.map((res) => res.status).sort()).toEqual([201, 409]);
    expect(results.find((res) => res.status === 409)?.body.error.code).toBe("SQUAD_LIMIT_REACHED");
    const saved = results.find((res) => res.status === 201)!.body.data;
    expect(saved).not.toHaveProperty("quotaSlot");
    expect(await SquadModel.countDocuments({ owner: alice.id })).toBe(MAX_SQUADS_PER_USER);

    await SquadModel.deleteOne({ _id: saved.id });
    await legacy[0]!.deleteOne();
    await Promise.all([createSquad(), createSquad()]);
    expect(await SquadModel.countDocuments({ owner: alice.id })).toBe(MAX_SQUADS_PER_USER);
  });

  it("caps how many squads one user keeps", async () => {
    await SquadModel.insertMany(
      Array.from({ length: MAX_SQUADS_PER_USER }, (_, i) => ({
        owner: alice.id,
        name: `S${i}`,
        formation: "4-3-3",
      })),
    );
    const res = await request(app).post(api).set("Authorization", alice.auth).send(squadBody());
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("SQUAD_LIMIT_REACHED");
  });
});

describe("GET /squads/me", () => {
  it("lists only the caller's squads, newest first", async () => {
    const first = await createSquad(alice.auth, { name: "First" });
    const second = await createSquad(alice.auth, { name: "Second", visibility: "public" });
    await createSquad(bob.auth, { name: "Bob's" });

    const res = await request(app).get(`${api}/me`).set("Authorization", alice.auth);

    expect(res.status).toBe(200);
    expect(res.body.data.map((s: { id: string }) => s.id)).toEqual([second.id, first.id]);
    expect(res.body.data[0].slots[0].player.name).toBe("Kylian Mbappe");
  });

  it("requires a signed-in user", async () => {
    expect((await request(app).get(`${api}/me`)).status).toBe(401);
  });
});

describe("GET /squads/:id", () => {
  it("shows a public squad to anyone, signed out included", async () => {
    const squad = await createSquad(alice.auth, { visibility: "public" });

    const anonymous = await request(app).get(`${api}/${squad.id}`);
    const other = await request(app).get(`${api}/${squad.id}`).set("Authorization", bob.auth);

    expect(anonymous.status).toBe(200);
    expect(anonymous.body.data).toMatchObject({ id: squad.id, owner: { name: "Alice" } });
    expect(other.status).toBe(200);
  });

  it("shows a private squad only to its owner, 404 for everyone else", async () => {
    const squad = await createSquad();

    expect(
      (await request(app).get(`${api}/${squad.id}`).set("Authorization", alice.auth)).status,
    ).toBe(200);
    const other = await request(app).get(`${api}/${squad.id}`).set("Authorization", bob.auth);
    expect(other.status).toBe(404);
    expect(other.body.error.code).toBe("NOT_FOUND");
    expect((await request(app).get(`${api}/${squad.id}`)).status).toBe(404);
  });

  it("401s on a bad token instead of falling back to the anonymous view", async () => {
    const squad = await createSquad(alice.auth, { visibility: "public" });
    const res = await request(app).get(`${api}/${squad.id}`).set("Authorization", "Bearer nope");
    expect(res.status).toBe(401);
  });

  it("404s on an unknown id and 400s on a malformed one", async () => {
    const unknown = await request(app).get(`${api}/${new Types.ObjectId().toHexString()}`);
    expect(unknown.status).toBe(404);
    const malformed = await request(app).get(`${api}/not-an-id`);
    expect(malformed.status).toBe(400);
    expect(malformed.body.error.code).toBe("INVALID_ID");
  });
});

describe("PATCH /squads/:id", () => {
  it("updates the owner's squad and recomputes OVR", async () => {
    const squad = await createSquad();
    const res = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({ name: "Renamed", visibility: "public", slots: [{ slotId: "gk", player: keeper }] });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ name: "Renamed", visibility: "public", ovr: 86 });
    expect(res.body.data.slots).toHaveLength(1);
  });

  it("changes the card theme and captain, and clears the captain with null", async () => {
    const squad = await createSquad();
    const patch = (body: Record<string, unknown>) =>
      request(app).patch(`${api}/${squad.id}`).set("Authorization", alice.auth).send(body);

    const themed = await patch({ cardTheme: "neon", captainSlot: "gk" });
    expect(themed.status).toBe(200);
    expect(themed.body.data).toMatchObject({ cardTheme: "neon", captainSlot: "gk", ovr: 89 });

    expect((await patch({ captainSlot: "lw" })).status).toBe(400);

    const cleared = await patch({ captainSlot: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.data).not.toHaveProperty("captainSlot");
    expect(cleared.body.data.cardTheme).toBe("neon");
  });

  it("drops the captain when new slots empty their slot", async () => {
    const squad = await createSquad(alice.auth, { captainSlot: "st" });
    const patch = (body: Record<string, unknown>) =>
      request(app).patch(`${api}/${squad.id}`).set("Authorization", alice.auth).send(body);

    const moved = await patch({ slots: [{ slotId: "gk", player: keeper }] });
    expect(moved.status).toBe(200);
    expect(moved.body.data).not.toHaveProperty("captainSlot");

    const kept = await patch({ name: "Still captained", captainSlot: "gk" });
    expect(kept.body.data.captainSlot).toBe("gk");
    const renamed = await patch({ name: "Renamed" });
    expect(renamed.body.data.captainSlot).toBe("gk");
  });

  it("keeps OVR when only the name changes", async () => {
    const squad = await createSquad();
    const res = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({ name: "Renamed" });
    expect(res.body.data).toMatchObject({ name: "Renamed", ovr: 89 });
  });

  it("re-checks existing slots when only the formation changes", async () => {
    const squad = await createSquad(); // has "st", which 4-4-2 doesn't
    const bad = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({ formation: "4-4-2" });
    expect(bad.status).toBe(400);

    const good = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({ formation: "4-4-2", slots: [{ slotId: "lst", player: striker }] });
    expect(good.status).toBe(200);
    expect(good.body.data).toMatchObject({ formation: "4-4-2", ovr: 91, chemistry: 1 });
  });

  it("rejects an empty body", async () => {
    const squad = await createSquad();
    const res = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({});
    expect(res.status).toBe(400);
  });

  it("403s on someone else's public squad and 404s on their private one", async () => {
    const shared = await createSquad(alice.auth, { visibility: "public" });
    const hidden = await createSquad(alice.auth);

    const onShared = await request(app)
      .patch(`${api}/${shared.id}`)
      .set("Authorization", bob.auth)
      .send({ name: "Mine now" });
    const onHidden = await request(app)
      .patch(`${api}/${hidden.id}`)
      .set("Authorization", bob.auth)
      .send({ name: "Mine now" });

    expect(onShared.status).toBe(403);
    expect(onShared.body.error.code).toBe("FORBIDDEN");
    expect(onHidden.status).toBe(404);
    expect((await SquadModel.findById(shared.id))?.name).toBe("My XI");
  });
});

describe("DELETE /squads/:id", () => {
  it("deletes the owner's squad", async () => {
    const squad = await createSquad();
    const res = await request(app).delete(`${api}/${squad.id}`).set("Authorization", alice.auth);
    expect(res.status).toBe(204);
    expect(await SquadModel.countDocuments()).toBe(0);
  });

  it("won't delete someone else's squad", async () => {
    const shared = await createSquad(alice.auth, { visibility: "public" });
    const res = await request(app).delete(`${api}/${shared.id}`).set("Authorization", bob.auth);
    expect(res.status).toBe(403);
    expect(await SquadModel.countDocuments()).toBe(1);
  });

  it("requires a signed-in user", async () => {
    const squad = await createSquad();
    expect((await request(app).delete(`${api}/${squad.id}`)).status).toBe(401);
  });
});

describe("squad edge cases", () => {
  it("rejects more than 11 players", async () => {
    const slots = Array.from({ length: 12 }, (_, i) => ({
      slotId: `s${i}`,
      player: new Types.ObjectId().toHexString(),
    }));
    const res = await request(app)
      .post(api)
      .set("Authorization", alice.auth)
      .send(squadBody({ slots }));
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d: { path: string }) => d.path)).toContain("body.slots");
  });

  it("treats player ids case-insensitively", async () => {
    const upper = striker.toUpperCase();
    const squad = await createSquad(alice.auth, { slots: [{ slotId: "st", player: upper }] });
    expect(squad).toMatchObject({ ovr: 91, slots: [{ player: { id: striker } }] });

    const twice = await request(app)
      .post(api)
      .set("Authorization", alice.auth)
      .send(
        squadBody({
          slots: [
            { slotId: "st", player: striker },
            { slotId: "lw", player: upper },
          ],
        }),
      );
    expect(twice.status).toBe(400);
    expect(twice.body.error.details).toEqual([
      { path: "body.slots.1.player", message: "Player picked twice" },
    ]);
  });

  it("counts the squad cap per user", async () => {
    await SquadModel.insertMany(
      Array.from({ length: MAX_SQUADS_PER_USER }, (_, i) => ({
        owner: alice.id,
        name: `S${i}`,
        formation: "4-3-3",
      })),
    );
    await createSquad(bob.auth);
  });

  it("rejects server-owned fields on PATCH too", async () => {
    const squad = await createSquad();
    const res = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({ name: "Renamed", ovr: 99, owner: bob.id });
    expect(res.status).toBe(400);
    expect((await SquadModel.findById(squad.id))?.name).toBe("My XI");
  });

  it("clears every slot and drops OVR to 0", async () => {
    const squad = await createSquad();
    const res = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({ slots: [] });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ slots: [], ovr: 0 });
  });

  it("stops showing a squad to others once it's made private again", async () => {
    const squad = await createSquad(alice.auth, { visibility: "public" });
    expect((await request(app).get(`${api}/${squad.id}`)).status).toBe(200);

    await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({ visibility: "private" })
      .expect(200);

    expect((await request(app).get(`${api}/${squad.id}`)).status).toBe(404);
    expect(
      (await request(app).get(`${api}/${squad.id}`).set("Authorization", bob.auth)).status,
    ).toBe(404);
  });

  it("401s PATCH signed out and 404s PATCH/DELETE on an unknown id", async () => {
    const squad = await createSquad();
    const ghost = `${api}/${new Types.ObjectId().toHexString()}`;

    expect((await request(app).patch(`${api}/${squad.id}`).send({ name: "X" })).status).toBe(401);
    expect(
      (await request(app).patch(ghost).set("Authorization", alice.auth).send({ name: "X" })).status,
    ).toBe(404);
    expect((await request(app).delete(ghost).set("Authorization", alice.auth)).status).toBe(404);
  });

  it("404s deleting someone else's private squad and keeps it", async () => {
    const hidden = await createSquad();
    const res = await request(app).delete(`${api}/${hidden.id}`).set("Authorization", bob.auth);
    expect(res.status).toBe(404);
    expect(await SquadModel.countDocuments()).toBe(1);
  });
});

describe("budget mode", () => {
  let star: string;
  let backup: string;
  beforeEach(async () => {
    star = await makePlayer("Star Striker", 92, ["ST"], 600);
    backup = await makePlayer("Backup Striker", 78, ["ST"], 50);
  });

  it("stores every squad's cost, the sum of its players' prices", async () => {
    const squad = await createSquad();
    expect(squad).toMatchObject({ mode: "free", cost: 20 });
    expect(squad.budget).toBeUndefined();
  });

  it("creates a budget squad within its cap", async () => {
    const squad = await createSquad(alice.auth, {
      budget: 650,
      slots: [
        { slotId: "st", player: star },
        { slotId: "gk", player: keeper },
      ],
    });
    expect(squad).toMatchObject({ mode: "budget", budget: 650, cost: 610 });
  });

  it("rejects a budget squad over its cap with both numbers", async () => {
    const res = await request(app)
      .post(api)
      .set("Authorization", alice.auth)
      .send(
        squadBody({
          budget: 650,
          slots: [
            { slotId: "st", player: star },
            { slotId: "lw", player: backup },
            { slotId: "gk", player: keeper },
          ],
        }),
      );
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({
      code: "OVER_BUDGET",
      details: { cost: 660, budget: 650 },
    });
  });

  it("only accepts the known caps", async () => {
    const res = await request(app)
      .post(api)
      .set("Authorization", alice.auth)
      .send(squadBody({ budget: 5000 }));
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toBe("body.budget");
  });

  it("keeps a budget squad within its cap on PATCH, and the cap can't change", async () => {
    const squad = await createSquad(alice.auth, { budget: 650 });
    const over = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({
        slots: [
          { slotId: "st", player: star },
          { slotId: "lw", player: backup },
          { slotId: "gk", player: keeper },
        ],
      });
    expect(over.status).toBe(400);
    expect(over.body.error.code).toBe("OVER_BUDGET");

    const fits = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({ slots: [{ slotId: "st", player: star }] });
    expect(fits.status).toBe(200);
    expect(fits.body.data).toMatchObject({ mode: "budget", budget: 650, cost: 600 });

    const raise = await request(app)
      .patch(`${api}/${squad.id}`)
      .set("Authorization", alice.auth)
      .send({ budget: 1200 });
    expect(raise.status).toBe(400);
  });

  it("remixes into a free squad and takes no budget", async () => {
    const original = await createSquad(alice.auth, { budget: 900, visibility: "public" });
    const plain = await request(app)
      .post(`${api}/${original.id}/remix`)
      .set("Authorization", bob.auth)
      .send(squadBody());
    expect(plain.status).toBe(201);
    expect(plain.body.data).toMatchObject({ mode: "free", cost: 20 });

    const withBudget = await request(app)
      .post(`${api}/${original.id}/remix`)
      .set("Authorization", bob.auth)
      .send(squadBody({ budget: 900 }));
    expect(withBudget.status).toBe(400);
  });
});

describe("POST /squads/:id/remix", () => {
  const remix = (id: string, auth = bob.auth, overrides: Record<string, unknown> = {}) =>
    request(app)
      .post(`${api}/${id}/remix`)
      .set("Authorization", auth)
      .send(squadBody({ name: "Bob's remix", ...overrides }));

  it("saves an edited copy for the caller, linked to the original, and counts it there", async () => {
    const original = await createSquad(alice.auth, { visibility: "public" });
    const res = await remix(original.id, bob.auth, {
      slots: [{ slotId: "st", player: striker }],
      captainSlot: "st",
    });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      name: "Bob's remix",
      owner: { id: bob.id },
      mode: "free",
      visibility: "private",
      remixedFrom: original.id,
      remixesCount: 0,
      captainSlot: "st",
      ovr: 91,
    });
    expect(res.body.data.slots).toHaveLength(1);
    expect((await SquadModel.findById(original.id))?.remixesCount).toBe(1);
  });

  it("remixes a draft squad into a free build", async () => {
    const original = await createSquad(alice.auth, { visibility: "public" });
    await SquadModel.updateOne({ _id: original.id }, { mode: "draft" });
    const res = await remix(original.id);
    expect(res.status).toBe(201);
    expect(res.body.data.mode).toBe("free");
  });

  it("lets the owner remix their own squad without counting it", async () => {
    const original = await createSquad();
    const res = await remix(original.id, alice.auth);
    expect(res.status).toBe(201);
    expect(res.body.data.remixedFrom).toBe(original.id);
    expect((await SquadModel.findById(original.id))?.remixesCount).toBe(0);
  });

  it("404s on someone else's private squad and creates nothing", async () => {
    const original = await createSquad();
    const res = await remix(original.id);
    expect(res.status).toBe(404);
    expect(await SquadModel.countDocuments({ owner: bob.id })).toBe(0);
  });

  it("validates the body like POST /squads and needs a signed-in user", async () => {
    const original = await createSquad(alice.auth, { visibility: "public" });
    const bad = await remix(original.id, bob.auth, { remixedFrom: original.id });
    expect(bad.status).toBe(400);
    const signedOut = await request(app).post(`${api}/${original.id}/remix`).send(squadBody());
    expect(signedOut.status).toBe(401);
    expect(await SquadModel.countDocuments({ owner: bob.id })).toBe(0);
    expect((await SquadModel.findById(original.id))?.remixesCount).toBe(0);
  });

  it("counts against the squad cap", async () => {
    const original = await createSquad(alice.auth, { visibility: "public" });
    await SquadModel.insertMany(
      Array.from({ length: MAX_SQUADS_PER_USER }, (_, i) => ({
        owner: bob.id,
        name: `XI ${i}`,
        formation: "4-3-3",
      })),
    );
    const res = await remix(original.id);
    expect(res.status).toBe(409);
    expect((await SquadModel.findById(original.id))?.remixesCount).toBe(0);
  });

  it("400s on a malformed id and 404s on an unknown one", async () => {
    expect((await remix("nope")).status).toBe(400);
    expect((await remix(new Types.ObjectId().toHexString())).status).toBe(404);
  });
});

describe("GET /squads/:id remixSource", () => {
  async function remixOf(sourceId: string) {
    const res = await request(app)
      .post(`${api}/${sourceId}/remix`)
      .set("Authorization", bob.auth)
      .send(squadBody({ visibility: "public" }));
    expect(res.status).toBe(201);
    return res.body.data.id as string;
  }
  const view = (id: string, auth?: string) => {
    const req = request(app).get(`${api}/${id}`);
    return auth ? req.set("Authorization", auth) : req;
  };

  it("names the original and its owner while it's public", async () => {
    const original = await createSquad(alice.auth, { visibility: "public", name: "Alice XI" });
    const id = await remixOf(original.id);
    const res = await view(id);
    expect(res.body.data.remixSource).toEqual({
      id: original.id,
      name: "Alice XI",
      owner: { id: alice.id, name: "Alice" },
    });
  });

  it("hides a private original from others but not from its owner", async () => {
    const original = await createSquad(alice.auth, { visibility: "public" });
    const id = await remixOf(original.id);
    await SquadModel.updateOne({ _id: original.id }, { visibility: "private" });

    expect((await view(id)).body.data.remixSource).toBeNull();
    expect((await view(id, bob.auth)).body.data.remixSource).toBeNull();
    expect((await view(id, alice.auth)).body.data.remixSource).toMatchObject({ id: original.id });
  });

  it("is null once the original is deleted, and for squads that aren't remixes", async () => {
    const original = await createSquad(alice.auth, { visibility: "public" });
    const id = await remixOf(original.id);
    await request(app).delete(`${api}/${original.id}`).set("Authorization", alice.auth);
    const res = await view(id);
    expect(res.status).toBe(200);
    expect(res.body.data.remixedFrom).toBe(original.id);
    expect(res.body.data.remixSource).toBeNull();
    const plain = await createSquad(alice.auth, { visibility: "public" });
    expect((await view(plain.id)).body.data.remixSource).toBeNull();
  });
});

describe("auth + squads together", () => {
  it("register → save a squad → share it → sign out keeps the share link working", async () => {
    const register = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "Cara", email: "cara@example.com", password: "correct-horse" })
      .expect(201);
    const auth = `Bearer ${register.body.data.accessToken as string}`;
    const cookie = ([] as string[])
      .concat(register.headers["set-cookie"] ?? [])
      .find((c) => c.startsWith("refresh_token="))!
      .split(";")[0]!;

    const squad = await createSquad(auth, { visibility: "public" });
    expect(squad).toMatchObject({ owner: { name: "Cara" } });

    // A refreshed access token works for the same squads.
    const refreshed = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", cookie)
      .expect(200);
    const mine = await request(app)
      .get(`${api}/me`)
      .set("Authorization", `Bearer ${refreshed.body.data.accessToken as string}`)
      .expect(200);
    expect(mine.body.data.map((s: { id: string }) => s.id)).toEqual([squad.id]);

    await request(app).post("/api/v1/auth/logout").set("Cookie", cookie).expect(204);
    expect((await request(app).get(`${api}/${squad.id}`)).status).toBe(200);
  });
});
