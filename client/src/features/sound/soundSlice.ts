import { createSlice } from "@reduxjs/toolkit";

/** localStorage key for the sound preference ("on" or absent). */
export const SOUND_KEY = "sds.sound";

/** Muted unless the user turned sound on in an earlier visit. */
export function readSoundPref(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

export function writeSoundPref(on: boolean) {
  try {
    if (on) localStorage.setItem(SOUND_KEY, "on");
    else localStorage.removeItem(SOUND_KEY);
  } catch {
    // Storage blocked (private mode): the setting lasts for this visit only.
  }
}

type SoundState = { enabled: boolean };

const soundSlice = createSlice({
  name: "sound",
  initialState: (): SoundState => ({ enabled: readSoundPref() }),
  reducers: {
    toggleSound: (state) => {
      state.enabled = !state.enabled;
    },
  },
});

export const { toggleSound } = soundSlice.actions;
export default soundSlice.reducer;
