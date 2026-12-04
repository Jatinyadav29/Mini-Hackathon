import { describe, expect, it } from "vitest";
import { FORMATION_SLOTS } from "@/lib/formation";
import { nearestInDirection, type Direction } from "./pitchKeyboard";

// 4-3-3 slot centres in "pixels" (x/y are already % of the slot area).
const slots = FORMATION_SLOTS["4-3-3"].map(({ id, x, y }) => ({ id, x: x * 4, y: y * 6 }));
const at = (id: string) => slots.find((s) => s.id === id)!;
const move = (id: string, dir: Direction) => nearestInDirection(at(id), slots, dir);

describe("nearestInDirection", () => {
  it("walks along a line", () => {
    expect(move("lcb", "left")).toBe("lb");
    expect(move("lcb", "right")).toBe("rcb");
    expect(move("lcm", "right")).toBe("cm");
    expect(move("st", "left")).toBe("lw");
  });

  it("moves between lines, preferring the slot straight ahead", () => {
    expect(move("gk", "up")).toMatch(/^(lcb|rcb)$/);
    expect(move("cm", "up")).toBe("st");
    expect(move("st", "down")).toBe("cm");
    expect(move("lb", "up")).toBe("lcm");
  });

  it("stays put at the edge of the pitch", () => {
    expect(move("lb", "left")).toBeUndefined();
    expect(move("rw", "right")).toBeUndefined();
    expect(move("gk", "down")).toBeUndefined();
    expect(move("st", "up")).toBeUndefined();
  });

  it("never returns the slot it starts on", () => {
    for (const s of slots) {
      for (const dir of ["up", "down", "left", "right"] as const) {
        expect(move(s.id, dir)).not.toBe(s.id);
      }
    }
  });

  it("reaches every slot from the keeper", () => {
    const seen = new Set(["gk"]);
    const queue = ["gk"];
    while (queue.length) {
      const id = queue.shift()!;
      for (const dir of ["up", "down", "left", "right"] as const) {
        const next = move(id, dir);
        if (next && !seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    expect(seen.size).toBe(11);
  });
});
