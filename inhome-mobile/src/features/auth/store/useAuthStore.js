import { create } from "zustand";
import authApi from "../api/authApi";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  status: "signedOut", // 'signedOut' | 'loading' | 'signedIn'
  error: null,

  login: async (credentials) => {
    set({ status: "loading", error: null });
    try {
      const { user, token } = await authApi.login(credentials);
      set({ user, token, status: "signedIn", error: null });
      return user;
    } catch (e) {
      set({ status: "signedOut", error: e.message });
      throw e;
    }
  },

  register: async (data) => {
    set({ status: "loading", error: null });
    try {
      const { user, token } = await authApi.register(data);
      set({ user, token, status: "signedIn", error: null });
      return user;
    } catch (e) {
      set({ status: "signedOut", error: e.message });
      throw e;
    }
  },

  logout: () =>
    set({ user: null, token: null, status: "signedOut", error: null }),
}));
