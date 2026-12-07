import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { DEFAULT_FORMATION, remapPicks, type Formation } from "@/lib/formation";
import type { Player, SquadCardTheme, SquadPlayers } from "@/types";

const DEFAULT_SQUAD_NAME = "My Dream XI";

/** The squad being built. Not persisted: saved squads live on the server. */
export interface DraftState {
  /** Players keyed by `PitchSlot.id`. */
  activeDraft: SquadPlayers;
  squadName: string;
  formation: Formation;
  cardTheme: SquadCardTheme;
  /**
   * The captain's player id, not slot: moves, swaps and formation changes keep it without extra
   * bookkeeping. Ignored (and dropped on save) once that player leaves the pitch.
   */
  captainId: string | null;
}

const initialState: DraftState = {
  activeDraft: {},
  squadName: DEFAULT_SQUAD_NAME,
  formation: DEFAULT_FORMATION,
  cardTheme: "auto",
  captainId: null,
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
    /** Drag and drop: moves `from`'s player to `to`, swapping with whoever is there. */
    moveSlotPlayer: (state, action: PayloadAction<{ from: string; to: string }>) => {
      const { from, to } = action.payload;
      const moving = state.activeDraft[from];
      if (!moving || from === to) return;
      const displaced = state.activeDraft[to];
      state.activeDraft[to] = moving;
      if (displaced) state.activeDraft[from] = displaced;
      else delete state.activeDraft[from];
    },
    setSquadName: (state, action: PayloadAction<string>) => {
      state.squadName = action.payload;
    },
    /** Switches formation and moves the picks over, so nobody is dropped. */
    setFormation: (state, action: PayloadAction<Formation>) => {
      state.activeDraft = remapPicks(state.activeDraft, state.formation, action.payload);
      state.formation = action.payload;
    },
    setCardTheme: (state, action: PayloadAction<SquadCardTheme>) => {
      state.cardTheme = action.payload;
    },
    /** `null` clears the captain. */
    setCaptain: (state, action: PayloadAction<string | null>) => {
      state.captainId = action.payload;
    },
    resetDraft: (state) => {
      state.activeDraft = {};
      state.captainId = null;
    },
    /** After saving, and on logout. */
    clearDraft: () => initialState,
  },
});

export const {
  setSlotPlayer,
  removeSlotPlayer,
  moveSlotPlayer,
  setSquadName,
  setFormation,
  setCardTheme,
  setCaptain,
  resetDraft,
  clearDraft,
} = draftSlice.actions;

export default draftSlice.reducer;
