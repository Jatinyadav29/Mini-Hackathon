import { describe, expect, it } from "vitest";
import { CARD_VARIANTS, resolveVariant } from "@/components/cards/cardVariants";
import { HERO_FAN, SHOWCASE_PLAYERS, kitCutout, landingCtas } from "./showcase";

const RATING_TIERS = new Set(["forged", "chrome", "crown", "prism", "obsidian"]);

describe("SHOWCASE_PLAYERS", () => {
  it("shows every card design exactly once", () => {
    const shown = SHOWCASE_PLAYERS.map((p) => p.cardVariant).sort();
    expect(shown).toEqual(Object.keys(CARD_VARIANTS).sort());
  });

  it("has unique ids and names", () => {
    expect(new Set(SHOWCASE_PLAYERS.map((p) => p.id)).size).toBe(SHOWCASE_PLAYERS.length);
    expect(new Set(SHOWCASE_PLAYERS.map((p) => p.name)).size).toBe(SHOWCASE_PLAYERS.length);
  });

  it("gives rating tiers a rating that really resolves to that tier", () => {
    for (const p of SHOWCASE_PLAYERS.filter((p) => RATING_TIERS.has(p.cardVariant))) {
      expect(resolveVariant({ rating: p.rating }), p.name).toBe(p.cardVariant);
    }
  });

  it("puts the 90+ star in the middle of the hero fan", () => {
    expect(HERO_FAN).toHaveLength(3);
    expect(HERO_FAN[1]!.cardVariant).toBe("obsidian");
    expect(HERO_FAN[1]!.rating).toBeGreaterThanOrEqual(90);
  });
});

describe("kitCutout", () => {
  it("returns an encoded SVG data URI carrying the kit colours", () => {
    const uri = kitCutout({
      shirt: ["#111111", "#222222"],
      collar: "#333333",
      skin: "#444444",
      hair: "#555555",
    });
    expect(uri.startsWith("data:image/svg+xml,")).toBe(true);
    const svg = decodeURIComponent(uri.slice("data:image/svg+xml,".length));
    for (const c of ["#111111", "#222222", "#333333", "#444444", "#555555"]) {
      expect(svg).toContain(c);
    }
    // `#` would end the URI early (fragment); raw `<`, `>` and spaces aren't valid in it.
    expect(uri).not.toMatch(/[<>#\s]/);
  });
});

describe("landingCtas", () => {
  it("sends signed-out visitors to register, with sign in as the quiet option", () => {
    expect(landingCtas(false)).toEqual({
      primary: { to: "/register", label: "Start drafting, free" },
      secondary: { to: "/login", label: "Sign in" },
    });
  });

  it("sends signed-in players straight into draft mode or the builder", () => {
    const ctas = landingCtas(true);
    expect(ctas.primary.to).toBe("/draft/play");
    expect(ctas.secondary.to).toBe("/draft");
  });
});
