import { afterEach, describe, expect, it, vi } from "vitest";
import { CUES, cueLength, revealCue, type CueName, type Voice } from "./cues";
import { isSoundEnabled, playCue, setSoundEnabled } from "./engine";
import reducer, { SOUND_KEY, readSoundPref, toggleSound, writeSoundPref } from "./soundSlice";

const allVoices = (): Voice[] => [
  ...Object.values(CUES).flat(),
  ...(["plain", "burst", "walkout"] as const).flatMap(revealCue),
];

describe("cues", () => {
  // Times are sums of decimals, so compare with a float tolerance.
  const EPS = 1e-9;

  it("keeps the UI cues under 150ms (DESIGN.md)", () => {
    const short: CueName[] = ["tick", "press", "confirm", "back"];
    for (const name of short) expect(cueLength(CUES[name])).toBeLessThanOrEqual(0.15 + EPS);
    for (const kind of ["plain", "burst", "walkout"] as const)
      expect(cueLength(revealCue(kind))).toBeLessThanOrEqual(0.3 + EPS);
    expect(cueLength(CUES.rankUp)).toBeLessThanOrEqual(0.5 + EPS);
    expect(cueLength(CUES.whistle)).toBeLessThanOrEqual(0.4 + EPS);
    expect(cueLength(CUES.goal)).toBeLessThanOrEqual(0.6 + EPS);
  });

  it("only has values Web Audio accepts", () => {
    for (const v of allVoices()) {
      expect(v.at).toBeGreaterThanOrEqual(0);
      expect(v.dur).toBeGreaterThan(0);
      expect(v.gain).toBeGreaterThan(0);
      expect(v.gain).toBeLessThanOrEqual(1);
      // Exponential ramps can't start or end at 0.
      expect(v.freq).toBeGreaterThan(0);
      if (v.to !== undefined) expect(v.to).toBeGreaterThan(0);
    }
  });

  it("grows the reveal chime with rarity", () => {
    const notes = (k: "plain" | "burst" | "walkout") =>
      revealCue(k).filter((v) => v.kind === "tone").length;
    expect(notes("plain")).toBeLessThan(notes("burst"));
    expect(notes("burst")).toBeLessThan(notes("walkout"));
    for (const k of ["plain", "burst", "walkout"] as const)
      expect(revealCue(k)[0]!.kind).toBe("noise");
  });
});

describe("engine", () => {
  afterEach(() => setSoundEnabled(false));

  it("is off by default and a no-op without Web Audio", () => {
    expect(isSoundEnabled()).toBe(false);
    expect(() => playCue("press")).not.toThrow();
    setSoundEnabled(true);
    expect(() => playCue(revealCue("walkout"))).not.toThrow();
  });
});

describe("sound preference", () => {
  afterEach(() => vi.unstubAllGlobals());

  const stubStorage = () => {
    const data = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    });
    return data;
  };

  it("is muted unless stored as on", () => {
    const data = stubStorage();
    expect(readSoundPref()).toBe(false);
    writeSoundPref(true);
    expect(data.get(SOUND_KEY)).toBe("on");
    expect(readSoundPref()).toBe(true);
    writeSoundPref(false);
    expect(data.has(SOUND_KEY)).toBe(false);
  });

  it("falls back to muted when storage throws", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(readSoundPref()).toBe(false);
    expect(() => writeSoundPref(true)).not.toThrow();
  });

  it("toggles", () => {
    stubStorage();
    const off = reducer(undefined, { type: "@@init" });
    expect(off.enabled).toBe(false);
    expect(reducer(off, toggleSound()).enabled).toBe(true);
  });
});
