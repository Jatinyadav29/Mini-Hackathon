import { createSlice } from "@reduxjs/toolkit";

const loadStorage = (key, fallback) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

const initialState = {
  users: loadStorage("registeredUsers", []),
  currentUser: loadStorage("currentUser", null),
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    registerUser: (state, action) => {
      state.users.push(action.payload);
      state.currentUser = action.payload;
    },

    setCurrentUser: (state, action) => {
      state.currentUser = action.payload;
    },

    logoutUser: (state) => {
      state.currentUser = null;
    },
  },
});

export const { registerUser, setCurrentUser, logoutUser } = authSlice.actions;
export default authSlice.reducer;
