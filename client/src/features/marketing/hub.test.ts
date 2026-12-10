import { describe, expect, it } from "vitest";
import { HUB_TILES, heroAction, hubGreeting, squadsLine } from "./hub";

describe("heroAction", () => {
  it("sends signed-out visitors to sign up", () => {
    expect(heroAction(false)).toEqual({ to: "/register", label: "Start drafting" });
  });

  it("sends signed-in players straight into draft mode", () => {
    expect(heroAction(true)).toEqual({ to: "/draft/play", label: "Play draft" });
  });
});

describe("hubGreeting", () => {
  it("greets by first name", () => {
    expect(hubGreeting("Jordan Lee Smith")).toBe("Welcome back, Jordan");
    expect(hubGreeting("  Sam  ")).toBe("Welcome back, Sam");
  });

  it("says what the app is when there is no name", () => {
    expect(hubGreeting(undefined)).toBe("Football squad draft");
    expect(hubGreeting("   ")).toBe("Football squad draft");
  });
});

describe("squadsLine", () => {
  it("describes the tile while the count is unknown", () => {
    expect(squadsLine(undefined)).toBe("Saved XIs and share links.");
  });

  it("invites a first save at zero", () => {
    expect(squadsLine(0)).toMatch(/no squads yet/i);
  });

  it("counts squads with the right plural", () => {
    expect(squadsLine(1)).toMatch(/^1 saved squad,/);
    expect(squadsLine(4)).toMatch(/^4 saved squads,/);
  });
});

describe("HUB_TILES", () => {
  it("lists the builds, Match, My squads, then Community, all unlocked", () => {
    expect(HUB_TILES.map((t) => t.id)).toEqual(["build", "budget", "match", "squads", "community"]);
    expect(HUB_TILES.map((t) => t.to)).toEqual([
      "/draft",
      "/draft/budget",
      "/match",
      "/collection",
      "/community",
    ]);
  });
});
