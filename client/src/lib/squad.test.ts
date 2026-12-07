import { describe, expect, it } from "vitest";
import type { Player, Squad } from "@/types";
import { flagEmoji } from "./player";
import { averageRating, slotOf, squadPlayers, toSlots } from "./squad";

const player = (id: string, rating: number, nationCode = "ar") =>
  ({ id, name: id, rating, nationCode }) as Player;

describe("squad helpers", () => {
  it("averageRating rounds like the server's OVR", () => {
    expect(averageRating([player("a", 90), player("b", 85)])).toBe(88);
    expect(averageRating([])).toBe(0);
  });

  it("squadPlayers keys players by slot and skips deleted ones", () => {
    const a = player("a", 90);
    const squad = {
      slots: [
        { slotId: "st", player: a },
        { slotId: "gk", player: null },
      ],
    } as Squad;
    expect(squadPlayers(squad)).toEqual({ st: a });
  });

  it("slotOf finds the slot a player fills", () => {
    const picks = { st: player("a", 90), gk: player("b", 80) };
    expect(slotOf(picks, "b")).toBe("gk");
    expect(slotOf(picks, "z")).toBeUndefined();
    expect(slotOf(picks, null)).toBeUndefined();
  });

  it("toSlots sends player ids", () => {
    expect(toSlots({ st: player("a", 90), gk: player("b", 80) })).toEqual([
      { slotId: "st", player: "a" },
      { slotId: "gk", player: "b" },
    ]);
  });

  it("flagEmoji handles ISO codes and home nations", () => {
    expect(flagEmoji(player("a", 1, "ar"))).toBe("🇦🇷");
    expect(flagEmoji(player("a", 1, "gb-eng"))).toBe("⚽");
  });
});
