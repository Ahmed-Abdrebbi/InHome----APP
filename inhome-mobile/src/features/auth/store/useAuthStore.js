import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  status: "signedOut", // 'signedOut' | 'loading' | 'signedIn'
  error: null,

  setSession: (user, token) =>
    set({ user, token, status: "signedIn", error: null }),
  setError: (error) => set({ error, status: "signedOut" }),
  logout: () =>
    set({ user: null, token: null, status: "signedOut", error: null }),
}));
