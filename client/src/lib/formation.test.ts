import { describe, expect, it } from "vitest";
import type { Player, SquadPlayers } from "@/types";
import {
  DEFAULT_FORMATION,
  FORMATION_SLOTS,
  FORMATIONS,
  formationSlots,
  remapPicks,
  type Formation,
} from "./formation";

const player = (id: string) => ({ id, name: id }) as Player;

/** One player per slot of the formation, named after the slot. */
const fullSquad = (formation: Formation): SquadPlayers =>
  Object.fromEntries(FORMATION_SLOTS[formation].map((s) => [s.id, player(`p-${s.id}`)]));

const ids = (picks: SquadPlayers) =>
  Object.values(picks)
    .map((p) => p.id)
    .sort();

describe("formations", () => {
  // The server owns slot ids, so read its constants straight from the repo (a runtime import, so
  // the client's typecheck and build never reach outside client/).
  it("uses the server's formations, slot ids and drawn positions, in the same order", async () => {
    const url = new URL("../../../server/src/modules/squads/squad.constants.ts", import.meta.url);
    const server = (await import(/* @vite-ignore */ url.href)) as {
      FORMATIONS: readonly string[];
      FORMATION_SLOTS: Record<string, readonly { id: string; position: string }[]>;
    };
    expect(FORMATIONS).toEqual(server.FORMATIONS);
    for (const f of FORMATIONS) {
      expect(FORMATION_SLOTS[f].map((s) => [s.id, s.posCode])).toEqual(
        server.FORMATION_SLOTS[f].map((s) => [s.id, s.position]),
      );
    }
  });

  it.each(FORMATIONS)("%s has 11 unique slots, one keeper, inside the pitch", (f) => {
    const slots = FORMATION_SLOTS[f];
    expect(slots).toHaveLength(11);
    expect(new Set(slots.map((s) => s.id)).size).toBe(11);
    expect(slots.filter((s) => s.category === "GK")).toHaveLength(1);
    expect(
      f
        .split("-")
        .map(Number)
        .reduce((a, b) => a + b),
    ).toBe(10);
    for (const { x, y } of slots) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(100);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(100);
    }
  });

  it.each(FORMATIONS)("%s matches its name, and each line sits behind the next", (f) => {
    const counts = f.split("-").map(Number);
    const line = (group: string) => FORMATION_SLOTS[f].filter((s) => s.category === group);
    expect(line("DEF")).toHaveLength(counts[0]);
    expect(line("MID")).toHaveLength(counts.slice(1, -1).reduce((a, b) => a + b));
    expect(line("FWD")).toHaveLength(counts[counts.length - 1]);

    // Higher y = deeper. Every keeper/defender/midfielder is deeper than everyone in front of them.
    const depth = (group: string) => line(group).map((s) => s.y);
    expect(Math.min(...depth("GK"))).toBeGreaterThan(Math.max(...depth("DEF")));
    expect(Math.min(...depth("DEF"))).toBeGreaterThan(Math.max(...depth("MID")));
    expect(Math.min(...depth("MID"))).toBeGreaterThan(Math.max(...depth("FWD")));
  });

  it("left-side slots sit left of their right-side twin", () => {
    for (const f of FORMATIONS) {
      const slots = FORMATION_SLOTS[f];
      for (const left of slots.filter((s) => s.id.startsWith("l"))) {
        const right = slots.find((s) => s.id === `r${left.id.slice(1)}`);
        if (!right) continue;
        expect(left.x, `${f} ${left.id}`).toBeLessThan(right.x);
        expect(left.x + right.x, `${f} ${left.id}`).toBe(100);
        expect(left.y, `${f} ${left.id}`).toBe(right.y);
      }
    }
  });

  it("formationSlots falls back to the default for an unknown formation", () => {
    expect(formationSlots("4-4-2")).toBe(FORMATION_SLOTS["4-4-2"]);
    expect(formationSlots("5-4-1")).toBe(FORMATION_SLOTS[DEFAULT_FORMATION]);
  });
});

describe("remapPicks", () => {
  it.each(FORMATIONS.flatMap((from) => FORMATIONS.map((to) => [from, to] as const)))(
    "%s → %s keeps all 11 players on the new formation's slots",
    (from, to) => {
      const picks = fullSquad(from);
      const result = remapPicks(picks, from, to);
      expect(Object.keys(result).sort()).toEqual(FORMATION_SLOTS[to].map((s) => s.id).sort());
      expect(ids(result)).toEqual(ids(picks));
    },
  );

  it("keeps players on slot ids both formations share", () => {
    const result = remapPicks(fullSquad("4-3-3"), "4-3-3", "4-4-2");
    for (const id of ["gk", "lb", "lcb", "rcb", "rb", "lcm", "rcm"]) {
      expect(result[id].id).toBe(`p-${id}`);
    }
  });

  it("moves the rest into their own line first, in order", () => {
    // 4-3-3 → 4-4-2 frees lm, rm (MID) and lst, rst (FWD) for cm, lw, st and rw.
    const result = remapPicks(fullSquad("4-3-3"), "4-3-3", "4-4-2");
    expect(result.lm.id).toBe("p-cm");
    expect(result.lst.id).toBe("p-lw");
    expect(result.rst.id).toBe("p-st");
    // No FWD slot left for rw, so it takes the first free slot.
    expect(result.rm.id).toBe("p-rw");
  });

  it("only moves the players there are, leaving other slots empty", () => {
    const picks = { gk: player("keeper"), lw: player("winger") };
    // lw has no slot in 4-2-3-1, and st is its only FWD slot.
    expect(remapPicks(picks, "4-3-3", "4-2-3-1")).toStrictEqual({
      gk: player("keeper"),
      st: player("winger"),
    });
  });

  it("returns the same picks when the formation doesn't change", () => {
    const picks = fullSquad("3-5-2");
    expect(remapPicks(picks, "3-5-2", "3-5-2")).toEqual(picks);
  });
});
