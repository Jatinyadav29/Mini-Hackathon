import { describe, expect, it } from "vitest";
import type { CardVariant } from "@/types";
import { resolveVariant } from "./cardVariants";

describe("resolveVariant", () => {
  it("maps rating bands to tiers", () => {
    expect(resolveVariant({ rating: 64 })).toBe("forged");
    expect(resolveVariant({ rating: 65 })).toBe("chrome");
    expect(resolveVariant({ rating: 74 })).toBe("chrome");
    expect(resolveVariant({ rating: 75 })).toBe("crown");
    expect(resolveVariant({ rating: 85 })).toBe("crown");
    expect(resolveVariant({ rating: 86 })).toBe("prism");
    expect(resolveVariant({ rating: 89 })).toBe("prism");
    expect(resolveVariant({ rating: 90 })).toBe("obsidian");
    expect(resolveVariant({ rating: 99 })).toBe("obsidian");
  });

  it("lets an explicit variant win over the rating", () => {
    expect(resolveVariant({ rating: 95, cardVariant: "nation" })).toBe("nation");
    expect(resolveVariant({ rating: 50, cardVariant: "neon" })).toBe("neon");
  });

  it("shows this week's In-Form players as neon, below a stored variant", () => {
    expect(resolveVariant({ rating: 70, tags: ["in-form"] })).toBe("neon");
    expect(resolveVariant({ rating: 88, cardVariant: "marble", tags: ["in-form"] })).toBe("marble");
  });

  it("puts the captain first, then the squad theme", () => {
    const icon = { rating: 91, cardVariant: "marble" as const, tags: ["icon", "in-form"] };
    expect(resolveVariant(icon, { theme: "nation", captain: true })).toBe("halftone");
    expect(resolveVariant(icon, { theme: "frost" })).toBe("frost");
    expect(resolveVariant(icon, { theme: "auto" })).toBe("marble");
    expect(resolveVariant({ rating: 66 }, { theme: "auto", captain: false })).toBe("chrome");
  });

  it("ignores a variant it doesn't know", () => {
    expect(resolveVariant({ rating: 88, cardVariant: "icon" as CardVariant })).toBe("prism");
    expect(resolveVariant({ rating: 88, cardVariant: "toString" as CardVariant })).toBe("prism");
  });
});
