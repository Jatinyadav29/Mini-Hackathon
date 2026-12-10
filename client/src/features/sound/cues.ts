/**
 * UI sound cues as data (DESIGN.md → Sound cues). Each cue is a few synth voices the engine
 * schedules with Web Audio, so there are no audio files and no dependency. Times are seconds
 * from the cue's start; gains are relative (the engine's master sits at about −18 dB).
 */

/** An oscillator note, optionally gliding from `freq` to `to`. */
export type ToneVoice = {
  kind: "tone";
  wave: OscillatorType;
  freq: number;
  to?: number;
  at: number;
  dur: number;
  gain: number;
};

/** A burst of white noise through a band-pass filter that sweeps from `freq` to `to`. */
export type NoiseVoice = {
  kind: "noise";
  freq: number;
  to?: number;
  at: number;
  dur: number;
  gain: number;
};

export type Voice = ToneVoice | NoiseVoice;

export type CueName = "tick" | "press" | "confirm" | "back" | "rankUp" | "whistle" | "goal";

/** How a card turns over in a pack (same split as the reveal's bursts). */
export type RevealKind = "plain" | "burst" | "walkout";

const tone = (
  wave: OscillatorType,
  freq: number,
  at: number,
  dur: number,
  gain: number,
  to?: number,
): ToneVoice => ({ kind: "tone", wave, freq, to, at, dur, gain });

export const CUES: Record<CueName, readonly Voice[]> = {
  /** Hover or focus of a menu tile: a tiny high click. */
  tick: [tone("triangle", 2400, 0, 0.03, 0.18)],
  /** A GameButton press: a low thump. */
  press: [tone("sine", 160, 0, 0.09, 0.9, 60), tone("triangle", 900, 0, 0.02, 0.12)],
  /** Save or pick: two rising notes. */
  confirm: [tone("triangle", 660, 0, 0.07, 0.5), tone("triangle", 990, 0.07, 0.07, 0.5)],
  /** Close: one falling note. */
  back: [tone("sine", 560, 0, 0.12, 0.5, 320)],
  /** Squad rank goes up: a quick major arpeggio, the last note held a little. */
  rankUp: [
    tone("triangle", 523, 0, 0.08, 0.45),
    tone("triangle", 659, 0.08, 0.08, 0.45),
    tone("triangle", 784, 0.16, 0.08, 0.45),
    tone("triangle", 1047, 0.24, 0.22, 0.5),
    tone("sine", 2093, 0.24, 0.22, 0.12),
  ],
  /** Kick-off, half time, full time: a referee's trill, two short blasts. */
  whistle: [
    tone("square", 2900, 0, 0.12, 0.12, 3100),
    { kind: "noise", freq: 3000, at: 0, dur: 0.12, gain: 0.15 },
    tone("square", 2900, 0.17, 0.2, 0.12, 3100),
    { kind: "noise", freq: 3000, at: 0.17, dur: 0.2, gain: 0.15 },
  ],
  /** A goal in the ticker: a crowd swell (wide noise) under a rising fifth. */
  goal: [
    { kind: "noise", freq: 500, to: 1400, at: 0, dur: 0.55, gain: 0.4 },
    tone("triangle", 523, 0.02, 0.12, 0.4),
    tone("triangle", 784, 0.14, 0.3, 0.45),
  ],
};

/** Chime notes per reveal kind: higher and fuller the rarer the card. */
const CHIME: Record<RevealKind, readonly number[]> = {
  plain: [880],
  burst: [1175, 1760],
  walkout: [1047, 1319, 1568],
};

/** A card flip: a short whoosh, then a chime that grows with rarity. */
export function revealCue(kind: RevealKind): Voice[] {
  const whoosh: NoiseVoice = { kind: "noise", freq: 600, to: 3200, at: 0, dur: 0.12, gain: 0.35 };
  const chime = CHIME[kind].map((freq, i) => tone("sine", freq, 0.1 + i * 0.03, 0.14, 0.35));
  return [whoosh, ...chime];
}

/** When the last voice of a cue ends, in seconds. */
export function cueLength(voices: readonly Voice[]): number {
  return voices.reduce((end, v) => Math.max(end, v.at + v.dur), 0);
}
