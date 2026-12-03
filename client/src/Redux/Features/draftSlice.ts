import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import playersData from "../../data/worldcup_players.json";
import type { Player, Squad, SquadPlayers } from "@/types";

export interface DraftState {
  playerPool: Player[];
  /** Players keyed by `PitchSlot.id`. */
  activeDraft: SquadPlayers;
  squadName: string;
  savedSquads: Squad[];
}

const initialSquads = ((): Squad[] => {
  try {
    return (JSON.parse(localStorage.getItem("savedSquads") ?? "null") as Squad[] | null) || [];
  } catch {
    return [];
  }
})();

const initialState: DraftState = {
  // JSON imports widen `position` to string; the data only holds FWD/MID/DEF/GK.
  playerPool: playersData as Player[],
  activeDraft: {},
  squadName: "My Dream XI",
  savedSquads: initialSquads,
};

export const draftSlice = createSlice({
  name: "draft",
  initialState,
  reducers: {
    setSlotPlayer: (
      state,
      action: PayloadAction<{ slotId: string; player: Player }>,
    ) => {
      const { slotId, player } = action.payload;
      state.activeDraft[slotId] = player;
    },
    removeSlotPlayer: (state, action: PayloadAction<string>) => {
      delete state.activeDraft[action.payload];
    },
    setSquadName: (state, action: PayloadAction<string>) => {
      state.squadName = action.payload;
    },
    saveSquad: (state) => {
      const newSquad: Squad = {
        id: Date.now().toString(),
        name: state.squadName || "Custom XI",
        formation: "4-3-3",
        players: { ...state.activeDraft },
        createdAt: new Date().toLocaleDateString(),
      };
      state.savedSquads.push(newSquad);
      state.activeDraft = {};
      state.squadName = "My Dream XI";
    },
    deleteSquad: (state, action: PayloadAction<string>) => {
      state.savedSquads = state.savedSquads.filter(
        (s) => s.id !== action.payload,
      );
    },
    resetDraft: (state) => {
      state.activeDraft = {};
    },
    clearAllSquadData: (state) => {
      state.activeDraft = {};
      state.savedSquads = [];
      state.squadName = "My Dream XI";
    },
  },
});

export const {
  setSlotPlayer,
  removeSlotPlayer,
  setSquadName,
  saveSquad,
  deleteSquad,
  resetDraft,
  clearAllSquadData,
} = draftSlice.actions;

export default draftSlice.reducer;
