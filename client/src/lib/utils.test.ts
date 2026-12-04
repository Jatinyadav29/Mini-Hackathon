import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("keeps a background colour next to the floodlight image", () => {
    expect(cn("bg-popover bg-floodlight")).toBe("bg-popover bg-floodlight");
  });

  it("keeps our text sizes next to text colours", () => {
    expect(cn("text-h1", "text-dim")).toBe("text-h1 text-dim");
  });

  it("still resolves real conflicts", () => {
    expect(cn("bg-popover", "bg-surface")).toBe("bg-surface");
  });
});
