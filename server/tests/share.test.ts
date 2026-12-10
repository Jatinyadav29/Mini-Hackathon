import express, { type RequestHandler } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { env } from "../src/config/env.js";
import { createCache, type CacheStore } from "../src/lib/cache.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { signAccessToken } from "../src/modules/auth/accessToken.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { thumbnailUrl } from "../src/modules/share/og/images.js";
import { scorerLines } from "../src/modules/share/og/matchImage.js";
import { surname } from "../src/modules/share/og/parts.js";
import { pitchRows, type SquadImageSlot } from "../src/modules/share/og/squadImage.js";
import { escapeHtml } from "../src/modules/share/share.page.js";
import { createShareRouter } from "../src/modules/share/share.routes.js";
import { FORMATION_SLOTS } from "../src/modules/squads/squad.constants.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();

// A 1×1 transparent PNG: what the stub "downloads" for every cutout.
const PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const loadImage = vi.fn(async (_url: string) => PIXEL);
const app = createApp({ rateLimit: false, loadImage });
const SLOTS = FORMATION_SLOTS["4-3-3"];
const passThrough: RequestHandler = (_req, _res, next) => next();

type User = { id: string; auth: string };

async function makeUser(name: string): Promise<User> {
  const user = await UserModel.create({ name, email: `${name.toLowerCase()}@example.com` });
  return { id: user.id as string, auth: `Bearer ${signAccessToken(user.id as string)}` };
}

let alice: User;
let bob: User;
let players: string[];

beforeEach(async () => {
  loadImage.mockClear();
  [alice, bob] = await Promise.all([makeUser("Alice"), makeUser("Bob")]);
  const docs = await PlayerModel.insertMany(
    SLOTS.map((slot, i) => ({
      slug: `p-${i}`,
      name: `Player ${slot.id.toUpperCase()}`,
      nation: "France",
      nationCode: "fr",
      league: "Ligue 1",
      club: "Test FC",
      positions: [slot.position],
      rating: 85,
      stats: { pac: 85, sho: 85, pas: 85, dri: 85, def: 85, phy: 85 },
      price: 50,
      imageUrl: `https://example.com/${i}.png`,
    })),
  );
  players = docs.map((p) => p.id as string);
});

async function makeSquad(
  owner: User,
  { visibility = "public", name = "Alice XI", size = 11 } = {},
) {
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

const metaContent = (html: string, key: string) =>
  html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)">`))?.[1];

describe("GET /s/:id (squad share page)", () => {
  it("serves Open Graph tags and redirects people to the viewer", async () => {
    const id = await makeSquad(alice, { name: `Alice's <XI> & "co"` });

    const res = await request(app).get(`/s/${id}`);
    expect(res.status).toBe(200);
    expect(res.type).toBe("text/html");
    expect(res.headers["content-security-policy"]).toContain("default-src 'none'");
    expect(res.headers["cache-control"]).toBe("public, max-age=300");

    const html = res.text;
    expect(metaContent(html, "og:title")).toBe(
      "Alice&#39;s &lt;XI&gt; &amp; &quot;co&quot; by Alice",
    );
    expect(html).not.toContain("<XI>");
    expect(metaContent(html, "og:description")).toContain("4-3-3 · 85 OVR");
    expect(metaContent(html, "og:description")).toContain("captained by Player ST");
    expect(metaContent(html, "og:url")).toBe(`${env.CLIENT_ORIGIN}/s/${id}`);
    expect(metaContent(html, "og:image")).toMatch(
      new RegExp(`^${env.CLIENT_ORIGIN}/og/s/${id}\\.png\\?v=\\d+$`),
    );
    expect(metaContent(html, "twitter:card")).toBe("summary_large_image");
    expect(html).toContain(
      `<meta http-equiv="refresh" content="0; url=${env.CLIENT_ORIGIN}/squad/${id}">`,
    );
  });

  it("mentions a squad that isn't full yet", async () => {
    const id = await makeSquad(alice, { size: 7 });
    const { text } = await request(app).get(`/s/${id}`);
    expect(metaContent(text, "og:description")).toContain("7/11 players");
  });

  it("gives private squads and bad ids the plain page: no name, no image", async () => {
    const id = await makeSquad(alice, { visibility: "private", name: "Secret XI" });
    for (const path of [`/s/${id}`, "/s/not-an-id", "/s/507f1f77bcf86cd799439011"]) {
      const res = await request(app).get(path);
      expect(res.status).toBe(404);
      expect(res.text).not.toContain("Secret XI");
      expect(metaContent(res.text, "og:image")).toBeUndefined();
      expect(metaContent(res.text, "og:title")).toBe("Squad Draft Studio");
      expect(res.text).toContain('http-equiv="refresh"');
    }
  });
});

describe("GET /og/s/:id.png (squad image)", () => {
  it("renders a 1200×630 PNG with the players' cutouts", async () => {
    const id = await makeSquad(alice);

    const res = await request(app).get(`/og/s/${id}.png`).buffer(true);
    expect(res.status).toBe(200);
    expect(res.type).toBe("image/png");
    expect(res.headers["cross-origin-resource-policy"]).toBe("cross-origin");
    expect(res.headers["cache-control"]).toMatch(/^public, max-age=\d+$/);
    const png = res.body as Buffer;
    expect(png.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
    expect(png.readUInt32BE(16)).toBe(1200); // IHDR width
    expect(png.readUInt32BE(20)).toBe(630); // IHDR height
    expect(loadImage).toHaveBeenCalledTimes(11);
    expect(loadImage).toHaveBeenCalledWith("https://example.com/0.png");
  });

  it("is a 404 for private squads and unknown ids", async () => {
    const id = await makeSquad(alice, { visibility: "private" });
    expect((await request(app).get(`/og/s/${id}.png`)).status).toBe(404);
    expect((await request(app).get("/og/s/507f1f77bcf86cd799439011.png")).status).toBe(404);
    expect(loadImage).not.toHaveBeenCalled();
  });

  it("is cached per squad version, so an edit renders a new image", async () => {
    const data = new Map<string, string>();
    const store: CacheStore = {
      get: async (key) => data.get(key) ?? null,
      set: async (key, value) => data.set(key, value),
    };
    // The share router alone, on a fake Redis (createApp only takes a real client).
    const share = express()
      .use(createShareRouter({ limit: () => passThrough, cache: createCache(store), loadImage }))
      .use(errorHandler);

    const id = await makeSquad(alice);
    const first = await request(share).get(`/og/s/${id}.png`).buffer(true);
    const second = await request(share).get(`/og/s/${id}.png`).buffer(true);
    expect(first.status).toBe(200);
    expect((second.body as Buffer).equals(first.body as Buffer)).toBe(true);
    expect(loadImage).toHaveBeenCalledTimes(11); // rendered once
    expect([...data.keys()]).toEqual([expect.stringMatching(new RegExp(`^og:v1:s:${id}:\\d+$`))]);

    await request(app)
      .patch(`/api/v1/squads/${id}`)
      .set("Authorization", alice.auth)
      .send({ name: "Renamed XI" })
      .expect(200);
    await request(share).get(`/og/s/${id}.png`).expect(200);
    expect(loadImage).toHaveBeenCalledTimes(22);
    expect(data.size).toBe(2);
  });
});

describe("match share", () => {
  async function playMatch() {
    const home = await makeSquad(alice, { name: "Alice XI" });
    const away = await makeSquad(bob, { name: "Bob XI" });
    const res = await request(app)
      .post("/api/v1/matches")
      .set("Authorization", alice.auth)
      .send({ home, away });
    expect(res.status).toBe(201);
    return res.body.data as {
      id: string;
      home: { stats: { goals: number } };
      away: { stats: { goals: number } };
    };
  }

  it("serves the score in the page and renders the report image", async () => {
    const match = await playMatch();
    const score = `${match.home.stats.goals}–${match.away.stats.goals}`;

    const page = await request(app).get(`/m/${match.id}`);
    expect(page.status).toBe(200);
    expect(metaContent(page.text, "og:title")).toBe(`Alice XI ${score} Bob XI`);
    expect(metaContent(page.text, "og:description")).toMatch(/^Full time: /);
    expect(metaContent(page.text, "og:description")).toContain("Player of the match: Player ");
    expect(metaContent(page.text, "og:image")).toBe(`${env.CLIENT_ORIGIN}/og/m/${match.id}.png`);
    expect(page.text).toContain(`url=${env.CLIENT_ORIGIN}/match/${match.id}`);

    const image = await request(app).get(`/og/m/${match.id}.png`).buffer(true);
    expect(image.status).toBe(200);
    expect((image.body as Buffer).subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
    expect(loadImage).toHaveBeenCalledTimes(1); // the player of the match
  });

  it("hides private matches", async () => {
    // Own squad vs own private squad: a private match.
    const home = await makeSquad(alice, { name: "Alice XI" });
    const away = await makeSquad(alice, { name: "Hidden XI", visibility: "private" });
    const res = await request(app)
      .post("/api/v1/matches")
      .set("Authorization", alice.auth)
      .send({ home, away });
    expect(res.body.data.visibility).toBe("private");
    const { id } = res.body.data as { id: string };

    const page = await request(app).get(`/m/${id}`);
    expect(page.status).toBe(404);
    expect(page.text).not.toContain("Hidden XI");
    expect((await request(app).get(`/og/m/${id}.png`)).status).toBe(404);
  });
});

describe("helpers", () => {
  it("escapeHtml escapes every markup character", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;",
    );
  });

  it("surname keeps short names, particles, and drops suffixes", () => {
    expect(surname("Vini Jr.")).toBe("Vini Jr.");
    expect(surname("Kevin De Bruyne")).toBe("De Bruyne");
    expect(surname("Virgil van Dijk")).toBe("van Dijk");
    expect(surname("Robert Lewandowski")).toBe("Lewandowski");
    expect(surname("Vinicius Junior Silva Jr")).toBe("Silva");
    expect(surname("Pedri")).toBe("Pedri");
  });

  it("pitchRows puts attack on top and keeps left → right order", () => {
    const slots: SquadImageSlot[] = FORMATION_SLOTS["4-2-3-1"].map((slot) => ({
      slotId: slot.id,
      position: slot.position,
      player: null,
      captain: false,
    }));
    expect(pitchRows(slots).map((row) => row.map((slot) => slot.slotId))).toEqual([
      ["st"],
      ["lam", "cam", "ram"],
      ["lcdm", "rcdm"],
      ["lb", "lcb", "rcb", "rb"],
      ["gk"],
    ]);
  });

  it("scorerLines lists minutes and folds the rest into “+n more”", () => {
    expect(scorerLines([{ name: "Kylian Mbappe", minutes: [12, 67] }])).toEqual([
      "Mbappe 12', 67'",
    ]);
    const many = [
      "Player Alpha",
      "Player Bravo",
      "Player Charlie",
      "Player Delta",
      "Player Echo",
    ].map((name, i) => ({ name, minutes: [i + 1] }));
    expect(scorerLines(many)).toEqual(["Alpha 1'", "Bravo 2'", "Charlie 3'", "+2 more"]);
  });

  it("thumbnailUrl asks Cloudinary for a small PNG and leaves other hosts alone", () => {
    expect(thumbnailUrl("https://res.cloudinary.com/demo/image/upload/v1/players/x.png")).toBe(
      "https://res.cloudinary.com/demo/image/upload/c_limit,w_200,h_200,f_png/v1/players/x.png",
    );
    expect(thumbnailUrl("https://example.com/x.png")).toBe("https://example.com/x.png");
  });
});
