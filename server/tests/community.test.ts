import { Types } from "mongoose";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { signAccessToken } from "../src/modules/auth/accessToken.js";
import { CommentModel } from "../src/modules/community/comment.model.js";
import { COMMENT_MAX_LENGTH } from "../src/modules/community/community.constants.js";
import { LikeModel } from "../src/modules/community/like.model.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { SquadModel } from "../src/modules/squads/squad.model.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();
const app = createApp({ rateLimit: false });
const api = "/api/v1/squads";

type User = { id: string; auth: string };

async function makeUser(name: string): Promise<User> {
  const user = await UserModel.create({ name, email: `${name.toLowerCase()}@example.com` });
  return { id: user.id as string, auth: `Bearer ${signAccessToken(user.id as string)}` };
}

let alice: User;
let bob: User;
let carol: User;
let striker: string;

beforeEach(async () => {
  alice = await makeUser("Alice");
  bob = await makeUser("Bob");
  carol = await makeUser("Carol");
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
  striker = player.id as string;
});

async function makeSquad(
  owner: User,
  { visibility = "public", name = "XI", empty = false } = {},
): Promise<string> {
  const res = await request(app)
    .post(api)
    .set("Authorization", owner.auth)
    .send({
      name,
      formation: "4-3-3",
      visibility,
      slots: empty ? [] : [{ slotId: "st", player: striker }],
    });
  expect(res.status).toBe(201);
  return res.body.data.id as string;
}

const like = (id: string, user: User) =>
  request(app).post(`${api}/${id}/like`).set("Authorization", user.auth);
const comment = (id: string, user: User, body: unknown) =>
  request(app).post(`${api}/${id}/comments`).set("Authorization", user.auth).send({ body });

describe("POST/DELETE /squads/:id/like", () => {
  it("likes once, counts once, and shows likedByMe", async () => {
    const id = await makeSquad(alice);

    const first = await like(id, bob);
    expect(first.status).toBe(200);
    expect(first.body.data).toEqual({ liked: true, likesCount: 1 });
    // Idempotent: a second like keeps one like and one count.
    expect((await like(id, bob)).body.data).toEqual({ liked: true, likesCount: 1 });
    expect((await like(id, carol)).body.data).toEqual({ liked: true, likesCount: 2 });
    expect(await LikeModel.countDocuments({ squad: id })).toBe(2);

    const asBob = await request(app).get(`${api}/${id}`).set("Authorization", bob.auth);
    expect(asBob.body.data).toMatchObject({ likesCount: 2, likedByMe: true });
    const signedOut = await request(app).get(`${api}/${id}`);
    expect(signedOut.body.data).toMatchObject({ likesCount: 2, likedByMe: false });
  });

  it("unlikes, idempotently", async () => {
    const id = await makeSquad(alice);
    await like(id, bob);

    const del = () => request(app).delete(`${api}/${id}/like`).set("Authorization", bob.auth);
    expect((await del()).body.data).toEqual({ liked: false, likesCount: 0 });
    expect((await del()).body.data).toEqual({ liked: false, likesCount: 0 });
    const asBob = await request(app).get(`${api}/${id}`).set("Authorization", bob.auth);
    expect(asBob.body.data).toMatchObject({ likesCount: 0, likedByMe: false });
  });

  it("won't let owners like their own squad", async () => {
    const id = await makeSquad(alice);
    const res = await like(id, alice);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("OWN_SQUAD");
    const own = await request(app).get(`${api}/${id}`).set("Authorization", alice.auth);
    expect(own.body.data.likedByMe).toBe(false);
  });

  it("404s on someone else's private squad, 401s signed out, 400s a bad id", async () => {
    const id = await makeSquad(alice, { visibility: "private" });
    expect((await like(id, bob)).status).toBe(404);
    expect((await request(app).post(`${api}/${id}/like`)).status).toBe(401);
    const bad = await like("nope", bob);
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("comments", () => {
  it("posts a comment with its author and counts it", async () => {
    const id = await makeSquad(alice);
    const res = await comment(id, bob, "  Great front three!  ");

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      body: "Great front three!",
      squad: id,
      user: { id: bob.id, name: "Bob" },
    });
    expect(res.body.data.user).not.toHaveProperty("email");
    const squad = await request(app).get(`${api}/${id}`);
    expect(squad.body.data.commentsCount).toBe(1);
  });

  it.each([
    ["empty", "   "],
    ["too long", "x".repeat(COMMENT_MAX_LENGTH + 1)],
    ["not a string", 42],
  ])("rejects a %s body", async (_label, body) => {
    const id = await makeSquad(alice);
    const res = await comment(id, bob, body);
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toBe("body.body");
  });

  it("lists newest first, a page at a time, signed out too", async () => {
    const id = await makeSquad(alice);
    for (const body of ["one", "two", "three"]) await comment(id, bob, body);

    const first = await request(app).get(`${api}/${id}/comments?limit=2`);
    expect(first.status).toBe(200);
    expect(first.body.data.map((c: { body: string }) => c.body)).toEqual(["three", "two"]);
    expect(first.body.meta).toMatchObject({ limit: 2 });

    const next = await request(app).get(
      `${api}/${id}/comments?limit=2&cursor=${first.body.meta.nextCursor}`,
    );
    expect(next.body.data.map((c: { body: string }) => c.body)).toEqual(["one"]);
    expect(next.body.meta.nextCursor).toBeNull();
  });

  it("follows the squad's visibility", async () => {
    const id = await makeSquad(alice, { visibility: "private" });
    expect((await comment(id, bob, "hi")).status).toBe(404);
    expect((await request(app).get(`${api}/${id}/comments`)).status).toBe(404);
    // The owner can still use their private squad's thread.
    expect((await comment(id, alice, "note to self")).status).toBe(201);
  });

  it("lets the author or the squad's owner delete, nobody else", async () => {
    const id = await makeSquad(alice);
    const byBob = (await comment(id, bob, "mine")).body.data.id as string;
    const byCarol = (await comment(id, carol, "spam")).body.data.id as string;
    const remove = (commentId: string, user: User) =>
      request(app).delete(`${api}/${id}/comments/${commentId}`).set("Authorization", user.auth);

    expect((await remove(byBob, carol)).status).toBe(403);
    expect((await remove(byBob, bob)).status).toBe(204);
    expect((await remove(byCarol, alice)).status).toBe(204);
    expect((await remove(byCarol, alice)).status).toBe(404);
    expect(await CommentModel.countDocuments({ squad: id })).toBe(0);
    expect((await SquadModel.findById(id))?.commentsCount).toBe(0);
  });

  it("404s a comment that belongs to another squad", async () => {
    const first = await makeSquad(alice, { name: "First" });
    const second = await makeSquad(alice, { name: "Second" });
    const commentId = (await comment(first, bob, "hi")).body.data.id as string;
    const res = await request(app)
      .delete(`${api}/${second}/comments/${commentId}`)
      .set("Authorization", alice.auth);
    expect(res.status).toBe(404);
  });
});

describe("deleting a squad", () => {
  it("removes its likes and comments", async () => {
    const id = await makeSquad(alice);
    await like(id, bob);
    await comment(id, bob, "bye");

    await request(app).delete(`${api}/${id}`).set("Authorization", alice.auth).expect(204);
    expect(await LikeModel.countDocuments({ squad: id })).toBe(0);
    expect(await CommentModel.countDocuments({ squad: id })).toBe(0);
  });
});

describe("GET /squads/public", () => {
  it("lists public squads with players, newest first, signed out", async () => {
    const older = await makeSquad(alice, { name: "Older" });
    const newer = await makeSquad(bob, { name: "Newer" });
    await makeSquad(alice, { name: "Hidden", visibility: "private" });
    await makeSquad(alice, { name: "Empty", empty: true });

    const res = await request(app).get(`${api}/public`);
    expect(res.status).toBe(200);
    expect(res.body.data.map((s: { id: string }) => s.id)).toEqual([newer, older]);
    expect(res.body.data[0]).toMatchObject({
      owner: { id: bob.id, name: "Bob" },
      slots: [{ slotId: "st", player: { id: striker } }],
    });
    expect(res.body.meta).toMatchObject({ nextCursor: null, sort: "new", limit: 12 });
  });

  it("sorts by likes (ties newest first) and pages through without repeats", async () => {
    const a = await makeSquad(alice, { name: "A" });
    const b = await makeSquad(alice, { name: "B" });
    const c = await makeSquad(alice, { name: "C" });
    const d = await makeSquad(alice, { name: "D" });
    await like(b, bob);
    await like(b, carol);
    await like(a, bob);

    const seen: string[] = [];
    let cursor: string | null = "";
    while (cursor !== null) {
      const res = await request(app).get(`${api}/public?sort=likes&limit=2&cursor=${cursor}`);
      expect(res.status).toBe(200);
      seen.push(...res.body.data.map((s: { id: string }) => s.id));
      cursor = res.body.meta.nextCursor as string | null;
    }
    expect(seen).toEqual([b, a, d, c]);
  });

  it("pages the newest-first feed too", async () => {
    const ids = [];
    for (const name of ["1", "2", "3"]) ids.push(await makeSquad(alice, { name }));
    const first = await request(app).get(`${api}/public?limit=2`);
    const next = await request(app).get(
      `${api}/public?limit=2&cursor=${first.body.meta.nextCursor}`,
    );
    expect([...first.body.data, ...next.body.data].map((s: { id: string }) => s.id)).toEqual(
      ids.reverse(),
    );
  });

  it.each([
    ["sort=top", "query.sort"],
    ["limit=100", "query.limit"],
    ["cursor=garbage", "query.cursor"],
  ])("rejects %s", async (query, path) => {
    const res = await request(app).get(`${api}/public?${query}`);
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].path).toBe(path);
  });

  it("isn't read as a squad id by GET /squads/:id", async () => {
    // A valid-looking id still goes to the squad lookup.
    const res = await request(app).get(`${api}/${new Types.ObjectId().toHexString()}`);
    expect(res.status).toBe(404);
  });
});
