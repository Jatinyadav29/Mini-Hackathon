import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Player, SquadPlayers } from "@/types";

const DEFAULT_SQUAD_NAME = "My Dream XI";

/** The squad being built. Not persisted: saved squads live on the server. */
export interface DraftState {
  /** Players keyed by `PitchSlot.id`. */
  activeDraft: SquadPlayers;
  squadName: string;
}

const initialState: DraftState = {
  activeDraft: {},
  squadName: DEFAULT_SQUAD_NAME,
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
    resetDraft: (state) => {
      state.activeDraft = {};
    },
    /** After saving, and on logout. */
    clearDraft: () => initialState,
  },
});

export const { setSlotPlayer, removeSlotPlayer, setSquadName, resetDraft, clearDraft } =
  draftSlice.actions;

export default draftSlice.reducer;
