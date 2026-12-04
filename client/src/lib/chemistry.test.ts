import { describe, expect, it } from "vitest";
import type { Player, Position, SquadPlayers } from "@/types";
import { FORMATION_LINKS, MAX_SQUAD_CHEMISTRY } from "./chemistry";
import clientSource from "./chemistry.ts?raw";
import { FORMATION_SLOTS, FORMATIONS } from "./formation";
import { squadChemistry } from "./squad";

const player = (id: string, positions: Position[], nation = "France") =>
  ({ id, name: id, nation, league: "Ligue 1", club: "PSG", positions }) as Player;

describe("chemistry", () => {
  // No shared package yet (DECISIONS 001), so the client keeps a copy of the server's module.
  // A runtime import, so the client's typecheck and build never reach outside client/.
  it("is byte-identical to the server's chemistry.ts", async () => {
    const url = new URL("../../../server/src/modules/squads/chemistry.ts", import.meta.url);
    const server = (await import(/* @vite-ignore */ `${url.href}?raw`)) as { default: string };
    expect(clientSource.length).toBeGreaterThan(1000);
    expect(clientSource).toBe(server.default);
  });

  it.each(FORMATIONS)("%s links only slots the client draws", (f) => {
    const ids = new Set(FORMATION_SLOTS[f].map((s) => s.id));
    for (const pair of FORMATION_LINKS[f] ?? []) {
      for (const id of pair) expect(ids.has(id), id).toBe(true);
    }
  });

  it.each(FORMATIONS)("squadChemistry gives a perfect %s 33", (f) => {
    const picks: SquadPlayers = Object.fromEntries(
      FORMATION_SLOTS[f].map((s) => [s.id, player(s.id, [s.posCode])]),
    );
    const chem = squadChemistry(f, picks);
    expect(chem.total).toBe(MAX_SQUAD_CHEMISTRY);
    expect(chem.links).toHaveLength(FORMATION_LINKS[f]?.length ?? -1);
  });

  it("squadChemistry scores the slot's position, not the player's line", () => {
    const chem = squadChemistry("4-3-3", {
      gk: player("gk", ["GK"]),
      lcb: player("lcb", ["CB"]),
      rcb: player("rcb", ["ST"]),
    });
    expect(chem.slots).toEqual({
      gk: { points: 3, fit: "natural" },
      lcb: { points: 3, fit: "natural" }, // (3 + 3) / 4 neighbours = 1.5
      rcb: { points: 0, fit: "off" },
    });
    expect(chem.total).toBe(6);
  });

  it("squadChemistry treats an unknown formation as the default", () => {
    const picks = { gk: player("gk", ["GK"]), lcb: player("lcb", ["CB"]) };
    expect(squadChemistry("9-0-1", picks)).toEqual(squadChemistry("4-3-3", picks));
  });
});
