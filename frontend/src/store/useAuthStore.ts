import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { authTypes } from "@venuza/shared";

export type User = authTypes.AuthUser;

interface AuthState {
  token: string | null;
  user: User | null;
  setUser: (user: User) => void;
  setToken: (token: string | null) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      clearAuth: () => set({ token: null, user: null }),
    }),
    {
      name: "venuza-auth",
    },
  ),
);

export const store = useAuthStore;

export const setToken = (token: string | null) =>
  useAuthStore.getState().setToken(token);

export const clearAuth = () => useAuthStore.getState().clearAuth();

export const setUser = (user: User) => {
  useAuthStore.getState().setUser(user);
};
