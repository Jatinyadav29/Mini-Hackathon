import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { signAccessToken } from "../src/modules/auth/accessToken.js";
import { POSITIONS } from "../src/modules/players/player.constants.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { DraftModel } from "../src/modules/drafts/draft.model.js";
import { FORMATION_SLOTS } from "../src/modules/squads/squad.constants.js";
import { SquadModel } from "../src/modules/squads/squad.model.js";
import * as squads from "../src/modules/squads/squads.service.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();
const app = createApp({ rateLimit: false });
const api = "/api/v1/drafts";
const stats = { pac: 80, sho: 80, pas: 80, dri: 80, def: 80, phy: 80 };

interface PlayerJson {
  id: string;
  rating: number;
  positions: string[];
}
interface DraftJson {
  id: string;
  status: string;
  formation?: string;
  captain?: PlayerJson;
  captainCandidates: PlayerJson[];
  picks: { slotId: string; candidates: PlayerJson[]; chosen?: PlayerJson }[];
  seed?: number;
}

async function makeUser(name: string) {
  const user = await UserModel.create({ name, email: `${name.toLowerCase()}@example.com` });
  return `Bearer ${signAccessToken(user.id as string)}`;
}

let alice: string;
let bob: string;

beforeEach(async () => {
  alice = await makeUser("Alice");
  bob = await makeUser("Bob");
  // 10 players per position, rated 72–93.
  await PlayerModel.insertMany(
    POSITIONS.flatMap((position, p) =>
      Array.from({ length: 10 }, (_, i) => ({
        slug: `${position.toLowerCase()}-${i}`,
        name: `${position} Player ${i}`,
        nation: ["France", "Spain"][i % 2],
        nationCode: ["fr", "es"][i % 2],
        league: "Test League",
        club: `Club ${p}`,
        positions: [position],
        rating: 72 + ((i * 7 + p) % 22),
        stats,
        price: 10,
        imageUrl: "https://example.com/p.png",
      })),
    ),
  );
});

const start = (auth = alice) => request(app).post(api).set("Authorization", auth);
const post = (id: string, action: string, body: object, auth = alice) =>
  request(app).post(`${api}/${id}/${action}`).set("Authorization", auth).send(body);

async function startDrafting() {
  const draft = (await start()).body.data as DraftJson;
  const captain =
    draft.captainCandidates.find((c) => c.positions[0] === "ST") ?? draft.captainCandidates[0]!;
  const res = await post(draft.id, "captain", {
    playerId: captain.id,
    formation: "4-3-3",
    slotId: "st",
  });
  expect(res.status).toBe(200);
  return res.body.data as DraftJson;
}

async function fillAll(draft: DraftJson) {
  let current = draft;
  for (const slot of FORMATION_SLOTS["4-3-3"]) {
    if (current.picks.some((p) => p.slotId === slot.id)) continue;
    const opened = await post(current.id, "open", { slotId: slot.id });
    expect(opened.status).toBe(200);
    const pack = (opened.body.data as DraftJson).picks.find((p) => p.slotId === slot.id)!;
    const picked = await post(current.id, "pick", {
      slotId: slot.id,
      playerId: pack.candidates[0]!.id,
    });
    expect(picked.status).toBe(200);
    current = picked.body.data as DraftJson;
  }
  return current;
}

describe("POST /drafts", () => {
  it("needs auth", async () => {
    expect((await request(app).post(api)).status).toBe(401);
    expect((await request(app).get(`${api}/current`)).status).toBe(401);
  });

  it("starts a draft with a captain pack of 84+ players in different positions, seed hidden", async () => {
    const res = await start();
    expect(res.status).toBe(201);
    const draft = res.body.data as DraftJson;
    expect(draft.status).toBe("captain");
    expect(draft.seed).toBeUndefined();
    expect(draft.captainCandidates).toHaveLength(5);
    expect(draft.captainCandidates.every((c) => c.rating >= 84)).toBe(true);
    expect(new Set(draft.captainCandidates.map((c) => c.positions[0])).size).toBe(5);
    expect(draft.picks).toEqual([]);
  });

  it("abandons the previous draft in progress", async () => {
    const first = (await start()).body.data as DraftJson;
    const second = (await start()).body.data as DraftJson;
    expect((await DraftModel.findById(first.id))?.status).toBe("abandoned");
    const current = await request(app).get(`${api}/current`).set("Authorization", alice);
    expect(current.body.data.id).toBe(second.id);
    expect(
      (
        await post(first.id, "captain", {
          playerId: first.captainCandidates[0]!.id,
          formation: "4-3-3",
          slotId: "st",
        })
      ).status,
    ).toBe(409);
  });

  it("keeps only one active draft when starts overlap", async () => {
    const responses = await Promise.all([start(), start()]);
    for (const res of responses) {
      // Serialized starts replace one another. Overlapping inserts conflict.
      if (res.status === 409) expect(res.body.error.code).toBe("DRAFT_STATE");
      else expect(res.status).toBe(201);
    }
    const active = await DraftModel.find({ status: { $in: ["captain", "drafting"] } });
    expect(active).toHaveLength(1);
    expect(responses.map((res) => res.body.data?.id)).toContain(active[0]!.id);
  });

  it("restores the existing picks when inserting the replacement fails", async () => {
    const first = await startDrafting();
    const insert = vi
      .spyOn(DraftModel.prototype, "save")
      .mockRejectedValueOnce(new Error("offline"));
    try {
      expect((await start()).status).toBe(500);
    } finally {
      insert.mockRestore();
    }
    const current = await request(app).get(`${api}/current`).set("Authorization", alice);
    expect(current.body.data).toMatchObject({
      id: first.id,
      status: "drafting",
      picks: first.picks,
    });
  });

  it("keeps a concurrent replacement when a failed start tries to restore old picks", async () => {
    const first = await startDrafting();
    let replacement: string | undefined;
    const insert = vi.spyOn(DraftModel.prototype, "save").mockImplementationOnce(async () => {
      replacement = (await start()).body.data.id;
      throw new Error("offline");
    });
    try {
      expect((await start()).status).toBe(500);
    } finally {
      insert.mockRestore();
    }
    expect(replacement).toBeDefined();
    const current = await request(app).get(`${api}/current`).set("Authorization", alice);
    expect(current.body.data.id).toBe(replacement);
    expect((await DraftModel.findById(first.id))?.status).toBe("abandoned");
  });

  it("returns 503 with no players and preserves the existing draft", async () => {
    const first = await start();
    await PlayerModel.deleteMany({});
    expect((await start()).body.error.code).toBe("NO_PLAYERS");
    expect((await DraftModel.findById(first.body.data.id))?.status).toBe("captain");
  });
});

describe("GET /drafts/current", () => {
  it("is null without a draft in progress", async () => {
    const res = await request(app).get(`${api}/current`).set("Authorization", alice);
    expect(res.status).toBe(200);
    expect(res.body.data).toBeNull();
  });

  it("ignores expired drafts", async () => {
    const draft = (await start()).body.data as DraftJson;
    await DraftModel.updateOne({ _id: draft.id }, { expiresAt: new Date(Date.now() - 1000) });
    expect(
      (await request(app).get(`${api}/current`).set("Authorization", alice)).body.data,
    ).toBeNull();
    expect((await post(draft.id, "open", { slotId: "gk" })).status).toBe(404);
  });
});

describe("POST /drafts/:id/captain", () => {
  it("places the captain and fixes the formation", async () => {
    const draft = await startDrafting();
    expect(draft.status).toBe("drafting");
    expect(draft.formation).toBe("4-3-3");
    expect(draft.picks).toHaveLength(1);
    expect(draft.picks[0]!.slotId).toBe("st");
    expect(draft.picks[0]!.chosen?.id).toBe(draft.captain?.id);
  });

  it("rejects players outside the pack, bad slots and a second captain", async () => {
    const draft = (await start()).body.data as DraftJson;
    const other = await PlayerModel.findOne({
      _id: { $nin: draft.captainCandidates.map((c) => c.id) },
    });
    const outside = await post(draft.id, "captain", {
      playerId: other!.id,
      formation: "4-3-3",
      slotId: "st",
    });
    expect(outside.status).toBe(400);
    expect(outside.body.error.details[0].path).toBe("body.playerId");
    const badSlot = await post(draft.id, "captain", {
      playerId: draft.captainCandidates[0]!.id,
      formation: "4-4-2",
      slotId: "st",
    });
    expect(badSlot.status).toBe(400);
    expect(
      (
        await post(draft.id, "captain", {
          playerId: draft.captainCandidates[0]!.id,
          formation: "4-3-3",
          slotId: "st",
        })
      ).status,
    ).toBe(200);
    const again = await post(draft.id, "captain", {
      playerId: draft.captainCandidates[1]!.id,
      formation: "4-3-3",
      slotId: "gk",
    });
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe("DRAFT_STATE");
  });

  it("is 404 for another user's draft and 400 for a bad id", async () => {
    const draft = (await start()).body.data as DraftJson;
    const body = { playerId: draft.captainCandidates[0]!.id, formation: "4-3-3", slotId: "st" };
    expect((await post(draft.id, "captain", body, bob)).status).toBe(404);
    expect((await post("nope", "captain", body)).status).toBe(400);
  });
});

describe("POST /drafts/:id/open + pick", () => {
  it("draws 5 natural-position candidates, the same pack on reopen", async () => {
    const draft = await startDrafting();
    const first = await post(draft.id, "open", { slotId: "gk" });
    expect(first.status).toBe(200);
    const pack = (first.body.data as DraftJson).picks.find((p) => p.slotId === "gk")!;
    expect(pack.candidates).toHaveLength(5);
    expect(pack.candidates.every((c) => c.positions.includes("GK"))).toBe(true);
    const again = await post(draft.id, "open", { slotId: "gk" });
    expect((again.body.data as DraftJson).picks.find((p) => p.slotId === "gk")!.candidates).toEqual(
      pack.candidates,
    );
  });

  it("allows one open pack at a time", async () => {
    const draft = await startDrafting();
    await post(draft.id, "open", { slotId: "gk" });
    const second = await post(draft.id, "open", { slotId: "lb" });
    expect(second.status).toBe(409);
    expect(second.body.error.details).toEqual({ slotId: "gk" });
  });

  it("lets only one of two simultaneous opens through", async () => {
    const draft = await startDrafting();
    const results = await Promise.all([
      post(draft.id, "open", { slotId: "gk" }),
      post(draft.id, "open", { slotId: "lb" }),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    const stored = await DraftModel.findById(draft.id);
    expect(stored?.picks).toHaveLength(2);
  });

  it("rejects filled slots, unopened slots and players outside the pack", async () => {
    const draft = await startDrafting();
    expect((await post(draft.id, "open", { slotId: "st" })).status).toBe(409);
    expect((await post(draft.id, "open", { slotId: "cdm" })).status).toBe(400);
    expect(
      (await post(draft.id, "pick", { slotId: "gk", playerId: draft.captain!.id })).status,
    ).toBe(409);
    await post(draft.id, "open", { slotId: "gk" });
    const wrong = await post(draft.id, "pick", { slotId: "gk", playerId: draft.captain!.id });
    expect(wrong.status).toBe(400);
    expect(wrong.body.error.details[0].path).toBe("body.playerId");
  });

  it("never offers a player twice in one draft", async () => {
    const full = await fillAll(await startDrafting());
    const offered = full.picks.slice(1).flatMap((p) => p.candidates.map((c) => c.id));
    expect(new Set(offered).size).toBe(offered.length);
    expect(offered).not.toContain(full.captain!.id);
  });

  it("widens to related positions when the natural pool is short", async () => {
    await PlayerModel.deleteMany({ positions: "LW" });
    const draft = await startDrafting();
    const res = await post(draft.id, "open", { slotId: "lw" });
    const pack = (res.body.data as DraftJson).picks.find((p) => p.slotId === "lw")!;
    expect(pack.candidates).toHaveLength(5);
    expect(pack.candidates.every((c) => c.positions[0] === "LM")).toBe(true);
  });
});

describe("POST /drafts/:id/finish", () => {
  it("needs all 11 slots", async () => {
    const draft = await startDrafting();
    const res = await post(draft.id, "finish", { name: "Draft XI" });
    expect(res.status).toBe(409);
    expect(res.body.error.details).toEqual({ filled: 1 });
  });

  it("creates a draft-mode squad once", async () => {
    const full = await fillAll(await startDrafting());
    const res = await post(full.id, "finish", { name: "Draft XI", visibility: "public" });
    expect(res.status).toBe(201);
    expect(res.body.data.mode).toBe("draft");
    expect(res.body.data.visibility).toBe("public");
    expect(res.body.data.slots).toHaveLength(11);
    expect(res.body.data.ovr).toBeGreaterThan(0);
    expect(res.body.data.cardTheme).toBe("auto");
    const captainSlot = full.picks.find((p) => p.chosen?.id === full.captain?.id)?.slotId;
    expect(captainSlot).toBeDefined();
    expect(res.body.data.captainSlot).toBe(captainSlot);
    const stored = await DraftModel.findById(full.id);
    expect(stored?.status).toBe("finished");
    expect(stored?.squad?.toHexString()).toBe(res.body.data.id);
    expect((await post(full.id, "finish", { name: "Again" })).status).toBe(409);
    expect(await SquadModel.countDocuments()).toBe(1);
    const current = await request(app).get(`${api}/current`).set("Authorization", alice);
    expect(current.body.data).toBeNull();
  });

  it("reuses the last available squad on retry after the draft link fails", async () => {
    const full = await fillAll(await startDrafting());
    const owner = (await DraftModel.findById(full.id))!.owner;
    await SquadModel.insertMany(
      Array.from({ length: 99 }, (_, i) => ({ owner, name: `S${i}`, formation: "4-3-3" })),
    );
    const link = vi.spyOn(DraftModel, "updateOne").mockRejectedValueOnce(new Error("offline"));
    try {
      expect((await post(full.id, "finish", { name: "Draft XI" })).status).toBe(500);
    } finally {
      link.mockRestore();
    }
    const original = await SquadModel.findOne({ draftId: full.id }).orFail();
    expect((await DraftModel.findById(full.id))?.status).toBe("drafting");
    const retry = await post(full.id, "finish", { name: "Retry" });
    expect(retry.status).toBe(201);
    expect(retry.body.data).toMatchObject({ id: original.id, name: "Draft XI" });
    expect(retry.body.data).not.toHaveProperty("draftId");
    expect((await DraftModel.findById(full.id))?.squad).toEqual(original._id);
    expect(await SquadModel.countDocuments()).toBe(100);
  });

  it("saves only one squad on simultaneous finishes", async () => {
    const full = await fillAll(await startDrafting());
    const finish = () => post(full.id, "finish", { name: "Draft XI" });
    const responses = await Promise.all([finish(), finish()]);
    expect(responses.map((res) => res.status).sort()).toEqual([201, 409]);
    expect(await SquadModel.countDocuments()).toBe(1);
  });

  it("links the saved squad even if a new draft starts before the link is written", async () => {
    const full = await fillAll(await startDrafting());
    const create = squads.createSquad;
    const spy = vi.spyOn(squads, "createSquad").mockImplementationOnce(async (...args) => {
      const saved = await create(...args);
      expect((await start()).status).toBe(201);
      return saved;
    });
    try {
      const res = await post(full.id, "finish", { name: "Draft XI" });
      expect(res.status).toBe(201);
      expect((await DraftModel.findById(full.id))?.squad?.toHexString()).toBe(res.body.data.id);
      expect(await DraftModel.countDocuments({ status: "captain" })).toBe(1);
    } finally {
      spy.mockRestore();
    }
  });

  it("keeps the draft open when the squad can't be saved", async () => {
    const full = await fillAll(await startDrafting());
    const owner = (await DraftModel.findById(full.id))!.owner;
    await SquadModel.insertMany(
      Array.from({ length: 100 }, (_, i) => ({ owner, name: `S${i}`, formation: "4-3-3" })),
    );
    const res = await post(full.id, "finish", { name: "Draft XI" });
    expect(res.body.error.code).toBe("SQUAD_LIMIT_REACHED");
    expect((await DraftModel.findById(full.id))?.status).toBe("drafting");
  });

  it("validates the body", async () => {
    const draft = await startDrafting();
    expect((await post(draft.id, "finish", { name: "" })).status).toBe(400);
    expect((await post(draft.id, "finish", { name: "X", mode: "free" })).status).toBe(400);
  });
});
