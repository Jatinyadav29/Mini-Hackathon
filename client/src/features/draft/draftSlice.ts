import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { DEFAULT_FORMATION, remapPicks, type Formation } from "@/lib/formation";
import type { Player, SquadPlayers } from "@/types";

const DEFAULT_SQUAD_NAME = "My Dream XI";

/** The squad being built. Not persisted: saved squads live on the server. */
export interface DraftState {
  /** Players keyed by `PitchSlot.id`. */
  activeDraft: SquadPlayers;
  squadName: string;
  formation: Formation;
}

const initialState: DraftState = {
  activeDraft: {},
  squadName: DEFAULT_SQUAD_NAME,
  formation: DEFAULT_FORMATION,
};

export const draftSlice = createSlice({
  name: "draft",
  initialState,
  reducers: {
    setSlotPlayer: (state, action: PayloadAction<{ slotId: string; player: Player }>) => {
      const { slotId, player } = action.payload;
      state.activeDraft[slotId] = player;
    },
    removeSlotPlayer: (state, action: PayloadAction<string>) => {
      delete state.activeDraft[action.payload];
    },
    setSquadName: (state, action: PayloadAction<string>) => {
      state.squadName = action.payload;
    },
    /** Switches formation and moves the picks over, so nobody is dropped. */
    setFormation: (state, action: PayloadAction<Formation>) => {
      state.activeDraft = remapPicks(state.activeDraft, state.formation, action.payload);
      state.formation = action.payload;
    },
    resetDraft: (state) => {
      state.activeDraft = {};
    },
    /** After saving, and on logout. */
    clearDraft: () => initialState,
  },
});

export const {
  setSlotPlayer,
  removeSlotPlayer,
  setSquadName,
  setFormation,
  resetDraft,
  clearDraft,
} = draftSlice.actions;

export default draftSlice.reducer;
