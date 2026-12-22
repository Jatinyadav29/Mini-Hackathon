import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { DEFAULT_FORMATION, remapPicks, type Formation } from "@/lib/formation";
import type { RemixDraft, RemixOrigin } from "@/features/squads/remix";
import { slotAllowance, squadCost } from "./budget";
import type { Player, SquadCardTheme, SquadPlayers } from "@/types";

const DEFAULT_SQUAD_NAME = "My Dream XI";
const BUDGET_SQUAD_NAME = "Budget XI";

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
  /** Set while remixing a saved squad: Save then goes to `POST /squads/:id/remix`. */
  remixOf: RemixOrigin | null;
  /**
   * Budget build only: the coin cap the players must fit in. `null` in the free build, and in
   * the budget build before a tier is chosen (the start screen shows then).
   */
  budget: number | null;
}

const initialState: DraftState = {
  activeDraft: {},
  squadName: DEFAULT_SQUAD_NAME,
  formation: DEFAULT_FORMATION,
  cardTheme: "auto",
  captainId: null,
  remixOf: null,
  budget: null,
};

/**
 * One builder's state and actions. Two instances: `draft` (Free build, `/draft`) and `budget`
 * (Budget build, `/draft/budget`), so a budget build never overwrites a free one.
 */
const createBuilderSlice = <Name extends string>(name: Name) =>
  createSlice({
    name,
    initialState,
    reducers: {
      /** In a budget build a pick that would go over the cap is ignored (the picker hides those). */
      setSlotPlayer: (state, action: PayloadAction<{ slotId: string; player: Player }>) => {
        const { slotId, player } = action.payload;
        if (
          state.budget !== null &&
          player.price > slotAllowance(state.activeDraft, state.budget, slotId)
        ) {
          return;
        }
        state.activeDraft[slotId] = player;
      },
      applyLineup: (state, action: PayloadAction<SquadPlayers>) => {
        if (state.budget !== null && squadCost(action.payload) > state.budget) return;
        state.activeDraft = action.payload;
        state.captainId = null;
        state.remixOf = null;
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
      /** Clears the pitch, keeping the budget. Starting from empty isn't a remix any more. */
      resetDraft: (state) => {
        state.activeDraft = {};
        state.captainId = null;
        state.remixOf = null;
      },
      /** Budget build: starts an empty build under `cap` (from the start screen). */
      startBudget: (_state, action: PayloadAction<number>): DraftState => ({
        ...initialState,
        squadName: BUDGET_SQUAD_NAME,
        budget: action.payload,
      }),
      /** Budget build: moves to another tier. The page only offers tiers the picks still fit. */
      setBudget: (state, action: PayloadAction<number>) => {
        if (squadCost(state.activeDraft) <= action.payload) state.budget = action.payload;
      },
      /** Keeps the players but saves as a plain new squad (the original is gone). */
      dropRemix: (state) => {
        state.remixOf = null;
      },
      /** Replaces the build with a saved squad to remix (see `remixDraft`). */
      startRemix: (_state, action: PayloadAction<RemixDraft>): DraftState => ({
        ...action.payload,
        budget: null,
      }),
      /** After saving, and on logout. */
      clearDraft: () => initialState,
    },
  });

export const draftSlice = createBuilderSlice("draft");
export const budgetSlice = createBuilderSlice("budget");

/** Which builder a screen drives: Free build or Budget build. */
export type BuilderMode = "free" | "budget";

/** Each builder's actions; `state.draft` and `state.budget` hold their state. */
export const builderActions = {
  free: draftSlice.actions,
  budget: budgetSlice.actions,
} as const;

/** The Free build's actions (most callers only ever touch that builder). */
export const {
  setSlotPlayer,
  removeSlotPlayer,
  moveSlotPlayer,
  setSquadName,
  setFormation,
  setCardTheme,
  setCaptain,
  resetDraft,
  startRemix,
  dropRemix,
  clearDraft,
} = draftSlice.actions;

export const budgetReducer = budgetSlice.reducer;
export default draftSlice.reducer;
