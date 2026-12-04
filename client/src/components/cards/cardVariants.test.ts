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

  it("ignores a variant it doesn't know", () => {
    expect(resolveVariant({ rating: 88, cardVariant: "icon" as CardVariant })).toBe("prism");
    expect(resolveVariant({ rating: 88, cardVariant: "toString" as CardVariant })).toBe("prism");
  });
});
