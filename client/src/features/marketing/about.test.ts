import { describe, expect, it } from "vitest";
import { CARD_VARIANTS } from "@/components/cards/cardVariants";
import { FORMATIONS } from "@/lib/formation";
import { ABOUT_STATS, ROADMAP, SOCIAL_LINKS } from "./about";

describe("About data", () => {
  it("reads formation and card style counts from the app", () => {
    const value = (label: string) => ABOUT_STATS.find((s) => s.label === label)?.value;
    expect(value("Formations")).toBe(String(FORMATIONS.length));
    expect(value("Card styles")).toBe(String(Object.keys(CARD_VARIANTS).length));
  });

  it("has exactly one current phase, with done phases before it and next ones after", () => {
    const statuses = ROADMAP.map((p) => p.status);
    expect(statuses.filter((s) => s === "current")).toHaveLength(1);
    const current = statuses.indexOf("current");
    expect(statuses.slice(0, current).every((s) => s === "done")).toBe(true);
    expect(statuses.slice(current + 1).every((s) => s === "next")).toBe(true);
  });

  it("links out over https without tracking parameters", () => {
    for (const link of SOCIAL_LINKS) {
      const url = new URL(link.href);
      expect(url.protocol).toBe("https:");
      expect(url.search).toBe("");
    }
  });
});
