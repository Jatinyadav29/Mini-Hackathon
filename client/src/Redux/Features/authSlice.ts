import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "@/types";

export interface AuthState {
  users: User[];
  currentUser: User | null;
}

// Trusts whatever is in localStorage: same behaviour as the JS version.
const loadStorage = <T>(key: string, fallback: T): T => {
  try {
    const data = localStorage.getItem(key);
    return data ? (JSON.parse(data) as T) : fallback;
  } catch {
    return fallback;
  }
};

const initialState: AuthState = {
  users: loadStorage<User[]>("registeredUsers", []),
  currentUser: loadStorage<User | null>("currentUser", null),
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    registerUser: (state, action: PayloadAction<User>) => {
      state.users.push(action.payload);
      state.currentUser = action.payload;
    },

    setCurrentUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
    },

    logoutUser: (state) => {
      state.currentUser = null;
    },
  },
});

export const { registerUser, setCurrentUser, logoutUser } = authSlice.actions;
export default authSlice.reducer;
