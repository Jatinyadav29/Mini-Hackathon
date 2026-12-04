import { describe, expect, it } from "vitest";
import { REST, mixTilt, tiltFromPointer } from "./tilt";

const rect = { left: 100, top: 200, width: 180, height: 252 };

describe("tiltFromPointer", () => {
  it("is flat at the centre", () => {
    const t = tiltFromPointer(190, 326, rect, 12);
    expect(t.mx).toBeCloseTo(50);
    expect(t.my).toBeCloseTo(50);
    expect(t.rx).toBeCloseTo(0);
    expect(t.ry).toBeCloseTo(0);
    expect(t.hyp).toBeCloseTo(0);
  });

  it("reaches the max tilt at the corners", () => {
    const topRight = tiltFromPointer(280, 200, rect, 12);
    expect(topRight.rx).toBeCloseTo(12);
    expect(topRight.ry).toBeCloseTo(12);
    expect(topRight.hyp).toBeCloseTo(1);
    const bottomLeft = tiltFromPointer(100, 452, rect, 12);
    expect(bottomLeft.rx).toBeCloseTo(-12);
    expect(bottomLeft.ry).toBeCloseTo(-12);
  });

  it("clamps a pointer outside the card", () => {
    const t = tiltFromPointer(9999, -50, rect, 10);
    expect(t.mx).toBe(100);
    expect(t.my).toBe(0);
    expect(t.rx).toBeCloseTo(10);
    expect(t.hyp).toBeLessThanOrEqual(1);
  });
});

describe("mixTilt", () => {
  it("blends and allows spring overshoot", () => {
    const to = { ...REST, rx: 10, s: 1.04 };
    expect(mixTilt(REST, to, 0)).toEqual(REST);
    expect(mixTilt(REST, to, 1).rx).toBeCloseTo(10);
    expect(mixTilt(REST, to, 0.5).s).toBeCloseTo(1.02);
    expect(mixTilt(REST, to, 1.1).rx).toBeCloseTo(11);
  });
});
