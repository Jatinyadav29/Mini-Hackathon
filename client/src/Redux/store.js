import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./Features/authSlice.js";
import draftReducer from "./Features/draftSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    draft: draftReducer,
  },
});

store.subscribe(() => {
  const { auth, draft } = store.getState();
  localStorage.setItem("registeredUsers", JSON.stringify(auth.users));
  localStorage.setItem("currentUser", JSON.stringify(auth.currentUser));
  localStorage.setItem("savedSquads", JSON.stringify(draft.savedSquads));
});
