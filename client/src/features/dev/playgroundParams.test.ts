import { describe, expect, it } from "vitest";
import {
  ALL_SIZES,
  ALL_VARIANTS,
  DEFAULTS,
  parsePlayground,
  serializePlayground,
  toggleIn,
} from "./playgroundParams";

const parse = (qs: string) => parsePlayground(new URLSearchParams(qs));

describe("parsePlayground", () => {
  it("returns the defaults for an empty query", () => {
    expect(parse("")).toEqual(DEFAULTS);
  });

  it("reads every field", () => {
    expect(parse("v=neon,prism&s=lg&p=dev-1&tilt=0&rm=on&down=1&sel=1&bg=pitch")).toEqual({
      variants: ["prism", "neon"],
      sizes: ["lg"],
      player: "dev-1",
      tilt: false,
      reducedMotion: "on",
      faceDown: true,
      selected: true,
      stage: "pitch",
    });
  });

  it("drops unknown values and falls back when nothing is left", () => {
    expect(parse("v=prism,nope").variants).toEqual(["prism"]);
    expect(parse("v=nope&s=xl").variants).toEqual(DEFAULTS.variants);
    expect(parse("s=xl").sizes).toEqual(DEFAULTS.sizes);
    expect(parse("rm=maybe&bg=moon&tilt=yes").reducedMotion).toBe("system");
    expect(parse("bg=moon").stage).toBe("bg");
    expect(parse("tilt=yes").tilt).toBe(true);
  });
});

describe("serializePlayground", () => {
  it("writes nothing for the defaults", () => {
    expect(serializePlayground(DEFAULTS).toString()).toBe("");
  });

  it("round-trips a changed state", () => {
    const state = {
      ...DEFAULTS,
      variants: ALL_VARIANTS.slice(0, 2),
      sizes: ["mini" as const],
      tilt: false,
      reducedMotion: "off" as const,
      stage: "surface" as const,
    };
    expect(parsePlayground(serializePlayground(state))).toEqual(state);
  });
});

describe("toggleIn", () => {
  it("adds in canonical order and removes", () => {
    expect(toggleIn(["lg"], "mini", ALL_SIZES)).toEqual(["mini", "lg"]);
    expect(toggleIn(["sm", "lg"], "sm", ALL_SIZES)).toEqual(["lg"]);
  });

  it("never empties the list", () => {
    expect(toggleIn(["md"], "md", ALL_SIZES)).toEqual(["md"]);
  });
});
