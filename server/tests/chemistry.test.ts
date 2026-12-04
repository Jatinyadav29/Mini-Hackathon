import { describe, expect, it } from "vitest";
import {
  calcChemistry,
  FORMATION_LINKS,
  linkStrength,
  MAX_SQUAD_CHEMISTRY,
  positionFit,
  type ChemPlayer,
  type ChemSlot,
} from "../src/modules/squads/chemistry.js";
import {
  FORMATION_SLOTS,
  FORMATIONS,
  type Formation,
} from "../src/modules/squads/squad.constants.js";

const player = (overrides: Partial<ChemPlayer> = {}): ChemPlayer => ({
  nation: "France",
  league: "Ligue 1",
  club: "PSG",
  positions: ["ST"],
  ...overrides,
});

/** The formation's slots, each filled by `fill(slot)` (undefined leaves it empty). */
const squad = (
  formation: Formation,
  fill: (slot: { id: string; position: string }) => ChemPlayer | undefined,
): ChemSlot[] => FORMATION_SLOTS[formation].map((slot) => ({ ...slot, player: fill(slot) }));

/** Everyone from one club, each in their own position. */
const perfect = (formation: Formation) =>
  squad(formation, (slot) => player({ positions: [slot.position] }));

describe("FORMATION_LINKS", () => {
  it("covers exactly the known formations", () => {
    expect(Object.keys(FORMATION_LINKS).sort()).toEqual([...FORMATIONS].sort());
  });

  it.each(FORMATIONS)("%s links real slots, once each, and reaches every slot", (formation) => {
    const ids = new Set(FORMATION_SLOTS[formation].map((s) => s.id));
    const links = FORMATION_LINKS[formation] ?? [];
    const seen = new Set<string>();
    for (const [a, b] of links) {
      expect(ids.has(a), a).toBe(true);
      expect(ids.has(b), b).toBe(true);
      expect(a).not.toBe(b);
      const key = [a, b].sort().join("-");
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
    }

    // Connected: walk from the keeper.
    const reached = new Set(["gk"]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const [a, b] of links) {
        if (reached.has(a) !== reached.has(b)) {
          reached.add(a);
          reached.add(b);
          grew = true;
        }
      }
    }
    expect([...reached].sort()).toEqual([...ids].sort());

    // Every slot has 2–5 neighbours, so no one is stranded or trivially maxed.
    for (const id of ids) {
      const degree = links.filter(([a, b]) => a === id || b === id).length;
      expect(degree, id).toBeGreaterThanOrEqual(2);
      expect(degree, id).toBeLessThanOrEqual(5);
    }
  });
});

describe("linkStrength", () => {
  it.each([
    [{}, 3],
    [{ club: "OM" }, 2],
    [{ club: "Real Madrid", league: "LaLiga" }, 1],
    [{ nation: "Spain" }, 2],
    [{ nation: "Spain", club: "OM" }, 1],
    [{ nation: "Spain", club: "Real Madrid", league: "LaLiga" }, 0],
  ])("%o against the base player is %i", (overrides, expected) => {
    expect(linkStrength(player(), player(overrides))).toBe(expected);
    expect(linkStrength(player(overrides), player())).toBe(expected);
  });
});

describe("positionFit", () => {
  it.each([
    [["ST"], "ST", "natural"],
    [["CAM", "ST"], "ST", "natural"],
    [["CF"], "ST", "near"],
    [["RWB"], "RB", "near"],
    [["CDM"], "CM", "near"],
    [["CM"], "CAM", "near"],
    [["LW"], "LM", "near"],
    [["CB"], "CDM", "off"],
    [["ST"], "GK", "off"],
    [["GK"], "CB", "off"],
    [["LB"], "RB", "off"],
  ])("%j in a %s slot is %s", (positions, slot, expected) => {
    expect(positionFit(player({ positions }), slot)).toBe(expected);
  });

  it("an unknown slot position is natural or off, never near", () => {
    expect(positionFit(player({ positions: ["XX"] }), "XX")).toBe("natural");
    expect(positionFit(player(), "XX")).toBe("off");
  });
});

describe("calcChemistry", () => {
  it.each(FORMATIONS)("a %s from one club, all in position, is 33", (formation) => {
    const chem = calcChemistry(formation, perfect(formation));
    expect(chem.total).toBe(MAX_SQUAD_CHEMISTRY);
    expect(Object.values(chem.slots).every((s) => s.points === 3 && s.fit === "natural")).toBe(
      true,
    );
    expect(chem.links).toHaveLength(FORMATION_LINKS[formation]?.length ?? -1);
    expect(chem.links.every((l) => l.strength === 3)).toBe(true);
  });

  it("an empty squad is 0 with no links", () => {
    expect(
      calcChemistry(
        "4-3-3",
        squad("4-3-3", () => undefined),
      ),
    ).toEqual({
      total: 0,
      slots: {},
      links: [],
    });
  });

  it("a lone player in position gets 1 (empty neighbours count as 0)", () => {
    const chem = calcChemistry(
      "4-3-3",
      squad("4-3-3", (s) => (s.id === "st" ? player() : undefined)),
    );
    expect(chem).toEqual({ total: 1, slots: { st: { points: 1, fit: "natural" } }, links: [] });
  });

  it("anyone out of position gets 0, however good their links", () => {
    const slots = perfect("4-3-3").map((s) =>
      s.id === "lcb" ? { ...s, player: player({ positions: ["ST"] }) } : s,
    );
    const chem = calcChemistry("4-3-3", slots);
    expect(chem.slots.lcb).toEqual({ points: 0, fit: "off" });
    // Their links still count for the neighbours.
    expect(chem.slots.gk?.points).toBe(3);
    expect(chem.total).toBe(30);
  });

  it("a related position caps a player at 2", () => {
    const slots = perfect("4-3-3").map((s) =>
      s.id === "st" ? { ...s, player: player({ positions: ["CF"] }) } : s,
    );
    const chem = calcChemistry("4-3-3", slots);
    expect(chem.slots.st).toEqual({ points: 2, fit: "near" });
    expect(chem.total).toBe(32);
  });

  it("averages link strength over neighbouring slots: ≥ 1.5 → +2, ≥ 0.75 → +1", () => {
    // 4-3-3 keeper's neighbours: lcb, rcb.
    const keeperWith = (lcb: ChemPlayer | undefined, rcb: ChemPlayer | undefined) =>
      calcChemistry(
        "4-3-3",
        squad("4-3-3", (s) =>
          s.id === "gk"
            ? player({ positions: ["GK"] })
            : s.id === "lcb"
              ? lcb
              : s.id === "rcb"
                ? rcb
                : undefined,
        ),
      ).slots.gk?.points;
    const cb = (overrides: Partial<ChemPlayer> = {}) => player({ positions: ["CB"], ...overrides });
    const stranger = { nation: "Spain", league: "LaLiga", club: "Real Madrid" };

    expect(keeperWith(cb(), cb())).toBe(3); // (3 + 3) / 2 = 3
    expect(keeperWith(cb(), undefined)).toBe(3); // 3 / 2 = 1.5
    expect(keeperWith(cb({ club: "OM" }), cb(stranger))).toBe(2); // 2 / 2 = 1
    expect(
      keeperWith(cb({ nation: "Spain", club: "OM" }), cb({ nation: "Spain", club: "OM" })),
    ).toBe(2); // 1
    expect(keeperWith(cb({ nation: "Spain", club: "OM" }), undefined)).toBe(1); // 0.5
    expect(keeperWith(cb(stranger), cb(stranger))).toBe(1); // 0
  });

  it("reports links in FORMATION_LINKS order, only between filled slots", () => {
    const chem = calcChemistry(
      "4-4-2",
      squad("4-4-2", (s) =>
        ["lst", "rst", "lm"].includes(s.id) ? player({ positions: [s.position] }) : undefined,
      ),
    );
    expect(chem.links).toEqual([
      { from: "lm", to: "lst", strength: 3 },
      { from: "lst", to: "rst", strength: 3 },
    ]);
  });

  it("an unknown formation scores position only", () => {
    const chem = calcChemistry("9-0-1", [
      { id: "a", position: "ST", player: player() },
      { id: "b", position: "GK", player: player() },
      { id: "c", position: "CB" },
    ]);
    expect(chem).toEqual({
      total: 1,
      slots: { a: { points: 1, fit: "natural" }, b: { points: 0, fit: "off" } },
      links: [],
    });
  });

  it("ignores links to slots that aren't in the list", () => {
    const chem = calcChemistry("4-3-3", [
      { id: "gk", position: "GK", player: player({ positions: ["GK"] }) },
    ]);
    expect(chem.total).toBe(1);
  });
});
