import { configureStore } from "@reduxjs/toolkit";
import draftReducer from "@/features/draft/draftSlice";
import soundReducer from "@/features/sound/soundSlice";

export const store = configureStore({
  reducer: {
    draft: draftReducer,
    sound: soundReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
