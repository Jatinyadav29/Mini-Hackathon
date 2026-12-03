import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/authSlice";
import draftReducer from "@/features/draft/draftSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    draft: draftReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

store.subscribe(() => {
  const { auth, draft } = store.getState();
  localStorage.setItem("registeredUsers", JSON.stringify(auth.users));
  localStorage.setItem("currentUser", JSON.stringify(auth.currentUser));
  localStorage.setItem("savedSquads", JSON.stringify(draft.savedSquads));
});
