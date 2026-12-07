import { CUES, type CueName, type Voice } from "./cues";

/**
 * The Web Audio synth that plays UI cues. Off until `setSoundEnabled(true)` (sound is muted by
 * default, DECISIONS 039). The AudioContext is created on the first cue played while enabled,
 * which is always inside a user gesture (the toggle itself plays one), so browsers allow it.
 * Every call is a no-op where Web Audio is missing (tests, old browsers).
 */

/** Master level, about −18 dB (DESIGN.md → Sound cues). */
const MASTER_GAIN = 0.125;
/** Attack and the floor exponential ramps decay to (they can't reach 0). */
const ATTACK = 0.005;
const FLOOR = 0.0001;

let enabled = false;
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

export function isSoundEnabled() {
  return enabled;
}

function context(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor = typeof window === "undefined" ? undefined : window.AudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = MASTER_GAIN;
  master.connect(ctx.destination);
  return ctx;
}

/** One second of white noise, made once and reused by every whoosh. */
function noiseBuffer(c: AudioContext): AudioBuffer {
  if (noise) return noise;
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

function envelope(c: AudioContext, start: number, v: Voice): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(v.gain, start + ATTACK);
  g.gain.exponentialRampToValueAtTime(FLOOR, start + v.dur);
  g.connect(master!);
  return g;
}

function schedule(c: AudioContext, t0: number, v: Voice) {
  const start = t0 + v.at;
  const end = start + v.dur;
  const out = envelope(c, start, v);

  if (v.kind === "tone") {
    const osc = c.createOscillator();
    osc.type = v.wave;
    osc.frequency.setValueAtTime(v.freq, start);
    if (v.to) osc.frequency.exponentialRampToValueAtTime(v.to, end);
    osc.connect(out);
    osc.start(start);
    osc.stop(end + 0.02);
    return;
  }

  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 1.2;
  band.frequency.setValueAtTime(v.freq, start);
  if (v.to) band.frequency.exponentialRampToValueAtTime(v.to, end);
  src.connect(band).connect(out);
  src.start(start);
  src.stop(end + 0.02);
}

/** Play a named cue (or a built one, like `revealCue`). Silent unless sound is on. */
export function playCue(cue: CueName | readonly Voice[]) {
  if (!enabled) return;
  const c = context();
  if (!c) return;
  if (c.state === "suspended") void c.resume();
  const voices = typeof cue === "string" ? CUES[cue] : cue;
  const t0 = c.currentTime + 0.01;
  for (const v of voices) schedule(c, t0, v);
}
