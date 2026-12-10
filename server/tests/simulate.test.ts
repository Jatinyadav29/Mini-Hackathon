import { describe, expect, it } from "vitest";
import type { Position } from "../src/modules/players/player.constants.js";
import {
  chemistryFactor,
  positionFit,
  simulateMatch,
  teamStrength,
  type SimTeam,
} from "../src/modules/matches/simulate.js";
import { FORMATION_SLOTS } from "../src/modules/squads/squad.constants.js";

const ATTACKERS: Position[] = ["ST", "LW", "RW"];

/** A 4-3-3 of one rating, everyone in position; forwards can't defend, centre-backs can't shoot. */
function team(rating: number, { chemistry = 25, tag = "p" } = {}): SimTeam {
  return {
    chemistry,
    slots: FORMATION_SLOTS["4-3-3"].map((slot, i) => ({
      slotId: slot.id,
      position: slot.position,
      player: {
        id: `${tag}${i}`,
        positions: [slot.position],
        rating,
        stats: {
          pac: rating,
          sho: slot.position === "CB" ? rating - 25 : rating,
          pas: rating,
          dri: rating,
          def: ATTACKERS.includes(slot.position) ? rating - 40 : rating,
          phy: rating,
        },
      },
    })),
  };
}

function season(home: SimTeam, away: SimTeam, games = 600) {
  let wins = 0;
  let draws = 0;
  let goals = 0;
  for (let seed = 1; seed <= games; seed++) {
    const { stats } = simulateMatch(home, away, seed);
    if (stats.home.goals > stats.away.goals) wins++;
    else if (stats.home.goals === stats.away.goals) draws++;
    goals += stats.home.goals + stats.away.goals;
  }
  return { winRate: wins / games, drawRate: draws / games, goalsPerGame: goals / games };
}

describe("simulateMatch", () => {
  it("is deterministic for a seed and varies across seeds", () => {
    const a = team(82, { tag: "a" });
    const b = team(80, { tag: "b" });
    expect(simulateMatch(a, b, 42)).toEqual(simulateMatch(a, b, 42));
    const scores = new Set(
      [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => {
        const { stats } = simulateMatch(a, b, seed);
        return `${stats.home.goals}-${stats.away.goals}`;
      }),
    );
    expect(scores.size).toBeGreaterThan(2);
  });

  it("keeps stats, events and ratings consistent", () => {
    const home = team(84, { tag: "h" });
    const away = team(78, { tag: "a" });
    for (let seed = 1; seed <= 50; seed++) {
      const { events, stats, ratings, playerOfMatch } = simulateMatch(home, away, seed);
      for (const side of ["home", "away"] as const) {
        const mine = events.filter((e) => e.side === side);
        expect(mine.filter((e) => e.type === "goal")).toHaveLength(stats[side].goals);
        expect(mine.filter((e) => e.type !== "yellow")).toHaveLength(stats[side].shots);
        expect(stats[side].onTarget).toBe(
          mine.filter((e) => e.type === "goal" || e.type === "save").length,
        );
        expect(stats[side].onTarget).toBeLessThanOrEqual(stats[side].shots);
        expect(Object.keys(ratings[side])).toHaveLength(11);
        for (const rating of Object.values(ratings[side])) {
          expect(rating).toBeGreaterThanOrEqual(3);
          expect(rating).toBeLessThanOrEqual(10);
        }
        // Saves are made by the other side's keeper.
        for (const save of mine.filter((e) => e.type === "save")) {
          expect(save.keeper).toBe(side === "home" ? "a0" : "h0");
        }
      }
      expect(stats.home.possession + stats.away.possession).toBe(100);
      expect(events.map((e) => e.minute)).toEqual(
        events.map((e) => e.minute).sort((x, y) => x - y),
      );
      expect(events.every((e) => e.minute >= 1 && e.minute <= 90)).toBe(true);
      // Assists never go to the scorer; the player of the match has the top rating.
      expect(events.every((e) => e.assist !== e.player)).toBe(true);
      const top = Math.max(...Object.values(ratings.home), ...Object.values(ratings.away));
      expect(ratings[playerOfMatch.side][playerOfMatch.player]).toBe(top);
    }
  });

  it("plays like football: about 2-3 goals, plenty of draws between equals", () => {
    const { winRate, drawRate, goalsPerGame } = season(
      team(80, { tag: "a" }),
      team(80, { tag: "b" }),
    );
    expect(goalsPerGame).toBeGreaterThan(2);
    expect(goalsPerGame).toBeLessThan(3.5);
    expect(drawRate).toBeGreaterThan(0.15);
    expect(winRate).toBeGreaterThan(0.28);
    expect(winRate).toBeLessThan(0.48);
  });

  it("favours the stronger squad without making it a sure thing", () => {
    const close = season(team(85, { tag: "a" }), team(80, { tag: "b" }));
    expect(close.winRate).toBeGreaterThan(0.45);
    expect(close.winRate).toBeLessThan(0.7);
    const gap = season(team(90, { tag: "a" }), team(72, { tag: "b" }));
    expect(gap.winRate).toBeGreaterThan(0.8);
  });

  it("rewards chemistry a little", () => {
    const full = season(
      team(80, { chemistry: 33, tag: "a" }),
      team(80, { chemistry: 0, tag: "b" }),
    );
    expect(full.winRate).toBeGreaterThan(0.42);
    expect(full.winRate).toBeLessThan(0.7);
  });
});

describe("engine pieces", () => {
  const player = (positions: Position[]) => ({
    id: "x",
    positions,
    rating: 80,
    stats: { pac: 80, sho: 80, pas: 80, dri: 80, def: 80, phy: 80 },
  });

  it("penalises playing out of position, most of all across the keeper line", () => {
    expect(positionFit(player(["ST"]), "ST")).toBe(1);
    expect(positionFit(player(["ST"]), "LW")).toBeLessThan(1);
    expect(positionFit(player(["ST"]), "CB")).toBeLessThan(positionFit(player(["ST"]), "LW"));
    expect(positionFit(player(["ST"]), "GK")).toBe(0.5);
    expect(positionFit(player(["GK"]), "CM")).toBe(0.5);
  });

  it("scales lines by chemistry and fit", () => {
    expect(chemistryFactor(0)).toBeLessThan(chemistryFactor(33));
    expect(chemistryFactor(99)).toBe(chemistryFactor(33));
    const base = teamStrength(team(80));
    const shuffled = team(80);
    // Swap the keeper and the striker.
    const [gk, st] = [shuffled.slots[0]!, shuffled.slots[9]!];
    shuffled.slots = shuffled.slots.map((s, i) =>
      i === 0 ? { ...gk, player: st.player } : i === 9 ? { ...st, player: gk.player } : s,
    );
    const worse = teamStrength(shuffled);
    expect(worse.keeper).toBeLessThan(base.keeper);
    expect(worse.attack).toBeLessThan(base.attack);
  });
});
