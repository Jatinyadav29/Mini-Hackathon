import { configureStore } from "@reduxjs/toolkit";
import draftReducer from "@/features/draft/draftSlice";

export const store = configureStore({
  reducer: {
    draft: draftReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

store.subscribe(() => {
  const { draft } = store.getState();
  localStorage.setItem("savedSquads", JSON.stringify(draft.savedSquads));
});
