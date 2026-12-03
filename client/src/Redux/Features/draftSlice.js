import { createSlice } from "@reduxjs/toolkit";
import playersData from "../../data/worldcup_players.json";

const initialSquads = (() => {
  try {
    return JSON.parse(localStorage.getItem("savedSquads")) || [];
  } catch {
    return [];
  }
})();

export const draftSlice = createSlice({
  name: "draft",
  initialState: {
    playerPool: playersData,
    activeDraft: {},
    squadName: "My Dream XI",
    savedSquads: initialSquads,
  },
  reducers: {
    setSlotPlayer: (state, action) => {
      const { slotId, player } = action.payload;
      state.activeDraft[slotId] = player;
    },
    removeSlotPlayer: (state, action) => {
      delete state.activeDraft[action.payload];
    },
    setSquadName: (state, action) => {
      state.squadName = action.payload;
    },
    saveSquad: (state) => {
      const newSquad = {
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
    deleteSquad: (state, action) => {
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
