import { Error as MongooseError, Types, type Document } from "mongoose";
import { describe, expect, it } from "vitest";
import { RefreshTokenModel } from "../src/modules/auth/refreshToken.model.js";
import { positionGroup } from "../src/modules/players/player.constants.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { SquadModel } from "../src/modules/squads/squad.model.js";
import { UserModel } from "../src/modules/users/user.model.js";

// Schema-level checks only (validate, toJSON, declared indexes): no database needed.

/** Runs schema validation (no DB round-trip) and returns the sorted failing paths. */
async function invalidPaths(doc: Document) {
  try {
    await doc.validate();
    return [];
  } catch (error) {
    if (!(error instanceof MongooseError.ValidationError)) throw error;
    return Object.keys(error.errors).sort();
  }
}

const stats = { pac: 90, sho: 88, pas: 80, dri: 91, def: 40, phy: 75 };
const validPlayer = {
  slug: "Kylian-Mbappe",
  name: "Kylian Mbappé",
  nation: "France",
  nationCode: "FR",
  league: "LaLiga",
  club: "Real Madrid",
  positions: ["ST", "LW"],
  rating: 91,
  stats,
  price: 950,
  imageUrl: "https://res.cloudinary.com/demo/image/upload/mbappe.png",
};

describe("PlayerModel", () => {
  it("accepts a valid player and normalises slug + nationCode", async () => {
    const player = new PlayerModel(validPlayer);

    expect(await invalidPaths(player)).toEqual([]);
    expect(player.slug).toBe("kylian-mbappe");
    expect(player.nationCode).toBe("fr");
    expect(player.tags).toEqual([]);
  });

  it("rejects bad positions, ratings, stats and variants", async () => {
    const player = new PlayerModel({
      ...validPlayer,
      positions: ["WINGER"],
      rating: 120,
      stats: { ...stats, pac: 0 },
      cardVariant: "holo",
    });

    expect(await invalidPaths(player)).toEqual([
      "cardVariant",
      "positions.0",
      "rating",
      "stats.pac",
    ]);
    expect(await invalidPaths(new PlayerModel({ ...validPlayer, positions: [] }))).toEqual([
      "positions",
    ]);
  });

  it("serialises with id and without _id/__v", async () => {
    const json = new PlayerModel(validPlayer).toJSON() as Record<string, unknown>;

    expect(json.id).toEqual(expect.any(String));
    expect(json).not.toHaveProperty("_id");
    expect(json).not.toHaveProperty("__v");
  });

  it("declares the search indexes from ARCHITECTURE.md", async () => {
    const keys = PlayerModel.schema.indexes().map(([fields]) => fields);

    expect(keys).toEqual(
      expect.arrayContaining([
        { rating: -1, _id: -1 },
        { positions: 1, rating: -1, _id: -1 },
        { nation: 1, rating: -1, _id: -1 },
        { league: 1, rating: -1, _id: -1 },
      ]),
    );
  });

  it("derives a hidden, accent-free searchName from the name", async () => {
    const player = new PlayerModel({ ...validPlayer, name: "N'Golo Kanté-Ødegaard" });
    await player.validate();

    expect(player.searchName).toBe("ngolo kante odegaard");
    expect(player.toJSON()).not.toHaveProperty("searchName");
  });

  it("maps detailed positions to client groups", async () => {
    expect(["GK", "LWB", "CAM", "CF"].map((p) => positionGroup(p as never))).toEqual([
      "GK",
      "DEF",
      "MID",
      "FWD",
    ]);
  });
});

describe("UserModel", () => {
  it("lowercases email, applies defaults and never serialises secrets", async () => {
    const user = new UserModel({
      name: "Jo",
      email: "  Jo@Example.COM ",
      passwordHash: "$2b$12$hash",
      googleId: "g-123",
    });

    expect(await invalidPaths(user)).toEqual([]);
    expect(user.email).toBe("jo@example.com");
    expect(user).toMatchObject({ coins: 0, emailVerified: false, avatar: "" });

    const json = user.toJSON() as Record<string, unknown>;
    expect(json).not.toHaveProperty("passwordHash");
    expect(json).not.toHaveProperty("googleId");
  });

  it("hides passwordHash from queries by default", async () => {
    expect(UserModel.schema.path("passwordHash").options.select).toBe(false);
  });

  it("requires name and email", async () => {
    expect(await invalidPaths(new UserModel({}))).toEqual(["email", "name"]);
  });
});

describe("SquadModel", () => {
  const slot = (slotId: string) => ({ slotId, player: new Types.ObjectId() });
  const base = { owner: new Types.ObjectId(), name: "Dream XI", formation: "4-3-3" };

  it("defaults to a private free-mode squad", async () => {
    const squad = new SquadModel({ ...base, slots: [slot("st"), slot("gk")] });

    expect(await invalidPaths(squad)).toEqual([]);
    expect(squad).toMatchObject({ mode: "free", visibility: "private", likesCount: 0, ovr: 0 });
  });

  it("rejects unknown formations, duplicate slots and more than 11 players", async () => {
    expect(await invalidPaths(new SquadModel({ ...base, formation: "2-3-5" }))).toEqual([
      "formation",
    ]);
    expect(
      await invalidPaths(new SquadModel({ ...base, slots: [slot("st"), slot("st")] })),
    ).toEqual(["slots"]);
    const twelve = Array.from({ length: 12 }, (_, i) => slot(`s${i}`));
    expect(await invalidPaths(new SquadModel({ ...base, slots: twelve }))).toEqual(["slots"]);
  });
});

describe("RefreshTokenModel", () => {
  it("expires documents via a TTL index on expiresAt", async () => {
    const ttl = RefreshTokenModel.schema.indexes().find(([fields]) => "expiresAt" in fields);

    expect(ttl?.[1]).toMatchObject({ expireAfterSeconds: 0 });
  });
});
