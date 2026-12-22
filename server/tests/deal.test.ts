import { expect, it } from "vitest";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { FORMATION_SLOTS } from "../src/modules/squads/squad.constants.js";
import { deal } from "../src/sockets/room.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();

it("reserves versatile fullbacks for the only right-back pool across all packs", async () => {
  const slots = FORMATION_SLOTS["4-3-3"];
  await PlayerModel.insertMany(
    slots.flatMap(({ id, position }) =>
      Array.from({ length: 6 }, (_, i) => ({
        name: id,
        slug: id + i,
        positions: position === "RB" ? ["LB", "RB"] : [position],
        rating: 80 + i,
        price: 80,
        nation: "France",
        nationCode: "fr",
        league: "League",
        club: "Club",
        imageUrl: "https://example.com/p.png",
        stats: { pac: 80, sho: 80, pas: 80, dri: 80, def: 80, phy: 80 },
      })),
    ),
  );
  const packs = await deal();
  expect(new Set(packs.flat().map((card) => card.id)).size).toBe(66);
  packs.forEach((pack, i) => {
    expect(pack).toHaveLength(6);
    for (const card of pack) expect(card.positions).toContain(slots[i]!.position);
    expect(pack.map((card) => card.rating)).toEqual(
      pack.map((card) => card.rating).sort((a, b) => b - a),
    );
  });
  await PlayerModel.deleteOne({ slug: "rb0" });
  await expect(deal()).rejects.toThrow("Insufficient players");
});
