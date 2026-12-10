import { describe, expect, it } from "vitest";
import {
  emptyBoardText,
  LEADERBOARD_PERIODS,
  LEADERBOARD_SORTS,
  otherStats,
  placeRank,
  scoreLabel,
  scoreUnit,
} from "./leaderboard";

describe("leaderboard options", () => {
  it("match the server's periods and sorts, week and likes first (the defaults)", () => {
    expect(LEADERBOARD_PERIODS.map((p) => p.id)).toEqual(["week", "all"]);
    expect(LEADERBOARD_SORTS.map((s) => s.id)).toEqual(["likes", "ovr", "chemistry"]);
  });
});

describe("scoreLabel / scoreUnit", () => {
  it("says weekly likes are this week's", () => {
    expect(scoreLabel("likes", "week")).toBe("Likes this week");
    expect(scoreLabel("likes", "all")).toBe("Likes");
    expect(scoreLabel("ovr", "week")).toBe("OVR");
    expect(scoreLabel("chemistry", "all")).toBe("Chemistry");
  });

  it("puts the chemistry cap after chemistry scores only", () => {
    expect(scoreUnit("chemistry")).toBe("/ 33");
    expect(scoreUnit("ovr")).toBeUndefined();
    expect(scoreUnit("likes")).toBeUndefined();
  });
});

describe("otherStats", () => {
  it("lists the two stats the board isn't ranked on", () => {
    const squad = { likesCount: 4, ovr: 82, chemistry: 21 };
    expect(otherStats(squad, "likes")).toEqual([
      { label: "OVR", value: 82 },
      { label: "Chem", value: 21 },
    ]);
    expect(otherStats(squad, "chemistry").map((s) => s.label)).toEqual(["Likes", "OVR"]);
  });
});

describe("placeRank", () => {
  it("colours places 1–3 gold, silver, bronze, and nothing after", () => {
    expect([1, 2, 3, 4].map(placeRank)).toEqual(["gold", "silver", "bronze", undefined]);
  });
});

describe("emptyBoardText", () => {
  it("fits the sort and period", () => {
    expect(emptyBoardText("likes", "week")).toMatch(/liked this week/);
    expect(emptyBoardText("likes", "all")).toMatch(/has a like yet/);
    expect(emptyBoardText("ovr", "week")).toMatch(/made this week/);
    expect(emptyBoardText("chemistry", "all")).toMatch(/^No public squads yet/);
  });
});
