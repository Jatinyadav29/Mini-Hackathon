import request from "supertest";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { env } from "../src/config/env.js";
import { signAccessToken } from "../src/modules/auth/accessToken.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { FORMATION_SLOTS } from "../src/modules/squads/squad.constants.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();
const app = createApp({ rateLimit: false });
const formation = "4-3-3";
const body = { formation, prompt: "counter-attacking XI under 900 coins" };
const plan = { priorities: ["pac"], cap: null, tactic: "Attack quickly." };
const fetchMock = vi.fn();
function reply(data: unknown) {
  fetchMock.mockResolvedValueOnce(
    Response.json({ choices: [{ message: { content: JSON.stringify(data) } }] }),
  );
}
let auth: string;
const post = (path = "build") =>
  request(app)
    .post("/api/v1/coach/" + path)
    .set("Authorization", auth);
const original = { AI_CHAT_URL: env.AI_CHAT_URL, AI_MODEL: env.AI_MODEL };
beforeEach(async () => {
  const user = await UserModel.create({ name: "Sam", email: "sam@example.com" });
  auth = "Bearer " + signAccessToken(user._id.toString());
  env.AI_CHAT_URL = "https://example.com/chat";
  env.AI_MODEL = "test";
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  Object.assign(env, original);
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

async function seed() {
  const slots = FORMATION_SLOTS[formation];
  return PlayerModel.insertMany(
    [...slots, { id: "fast", position: "ST" }, { id: "star", position: "ST" }].map(
      ({ id, position }) => ({
        name: id,
        slug: id,
        positions: id === "rb" ? ["LB", "RB"] : [position],
        rating: id === "star" ? 99 : 80,
        price: id === "star" ? 101 : id === "rb" ? 79 : 80,
        nation: "France",
        nationCode: "fr",
        league: "Ligue 1",
        club: "FC",
        imageUrl: "https://example.com/p.png",
        stats: { pac: id === "fast" ? 99 : 70, sho: 80, pas: 80, dri: 80, def: 80, phy: 80 },
      }),
    ),
  );
}

it("requires auth and rejects invalid inputs before calling the provider", async () => {
  await request(app).post("/api/v1/coach/build").send(body).expect(401);
  await post()
    .send({ ...body, prompt: " " })
    .expect(400);
  await post("analyze").send({ formation, slots: [] }).expect(400);
  expect(fetchMock).not.toHaveBeenCalled();
});
it("enforces the prompt and tier, finds distinct natural players and prioritizes pace", async () => {
  await seed();
  reply(plan);
  const {
    body: { data },
  } = await post().send(body).expect(200);
  expect(data).toMatchObject({
    cost: 879,
    cap: 899,
    players: { st: { name: "fast" }, rb: { name: "rb" }, lb: { name: "lb" } },
  });
  expect(new Set(Object.values<{ id: string }>(data.players).map((p) => p.id)).size).toBe(11);
  reply(plan);
  await post()
    .send({ ...body, budget: 650 })
    .expect(422);
});
it.each([
  ["Players under 25 years old, max 2 per club", null],
  ["Max 2 per club, under 900 coins", 899],
  ["Up to 1,200 coins, preferably less than 900 coins", 899],
  ["Fast XI under 900", 899],
] as const)("resolves the XI coin limit for %s", async (prompt, expected) => {
  await seed();
  reply(plan);
  const { body } = await post().send({ formation, prompt }).expect(200);
  expect(body.data.cap).toBe(expected);
});
it("analyzes database stats and chemistry and rejects invalid slots", async () => {
  const players = await seed();
  const slots = players.slice(0, 11).map((p) => ({ slotId: p.name, player: p._id.toString() }));
  const report = { strength: "Passing", weakness: "Pace", adjustment: "Drop deeper." };
  reply(report);
  await post("analyze").send({ formation, slots }).expect(200, { data: report });
  const input = JSON.parse(JSON.parse(fetchMock.mock.calls[0]![1].body).messages[1].content);
  expect(input.chemistry.total).toBe(33);
  expect(input.lineup[0].player.stats.pac).toBe(70);
  slots[0]!.slotId = "wrong";
  await post("analyze").send({ formation, slots }).expect(400);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
it("handles invalid provider output and disabled configuration", async () => {
  reply({ ...plan, priorities: ["bogus"] });
  await post().send(body).expect(502);
  env.AI_MODEL = undefined;
  await post().send(body).expect(503);
});
