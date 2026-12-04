import { describe, expect, it } from "vitest";
import { composite, contrastRatio, parseColor, wcagLevel } from "./contrast";

describe("contrast helpers", () => {
  it("parses hex and the rgb() forms browsers return", () => {
    expect(parseColor("#fff")).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseColor("#2A63F6")).toEqual({ r: 42, g: 99, b: 246, a: 1 });
    expect(parseColor("rgb(255 255 255 / 0.08)")).toEqual({ r: 255, g: 255, b: 255, a: 0.08 });
    expect(parseColor("rgba(1, 2, 3, 0.5)")).toEqual({ r: 1, g: 2, b: 3, a: 0.5 });
    expect(parseColor("oklch(0.5 0.1 200)")).toBeNull();
  });

  it("matches known WCAG ratios", () => {
    const white = parseColor("#ffffff")!;
    const black = parseColor("#000000")!;
    expect(contrastRatio(white, black)).toBeCloseTo(21, 5);
    expect(contrastRatio(black, white)).toBeCloseTo(21, 5);
    expect(contrastRatio(parseColor("#777777")!, white)).toBeCloseTo(4.48, 2);
  });

  it("composites translucent text before measuring", () => {
    const bg = parseColor("#000000")!;
    const half = parseColor("rgb(255 255 255 / 0.5)")!;
    expect(composite(half, bg).r).toBeCloseTo(127.5);
    expect(contrastRatio(half, bg)).toBeLessThan(contrastRatio(parseColor("#fff")!, bg));
  });

  it("grades ratios", () => {
    expect(wcagLevel(7.1)).toBe("AAA");
    expect(wcagLevel(4.5)).toBe("AA");
    expect(wcagLevel(3.2)).toBe("AA large");
    expect(wcagLevel(2.9)).toBe("fail");
  });
});
