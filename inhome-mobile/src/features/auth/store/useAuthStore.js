import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import authApi from "../api/authApi";

const TOKEN_KEY = "inhome_auth_token";
const USER_KEY = "inhome_user_data";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  status: "signedOut", // 'signedOut' | 'loading' | 'signedIn'
  error: null,

  hydrate: async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      const userJson = await SecureStore.getItemAsync(USER_KEY);
      if (token && userJson) {
        set({
          token,
          user: JSON.parse(userJson),
          status: "signedIn",
          error: null,
        });
      }
    } catch {
      set({ user: null, token: null, status: "signedOut" });
    }
  },

  login: async (credentials) => {
    set({ status: "loading", error: null });
    if (process.env.EXPO_PUBLIC_USE_MOCKS === "true") {
      const demoUser = {
        id: "demo_user_1",
        fullName: "Demo User",
        phone: credentials.phone,
        role: "CLIENT",
      };
      set({ user: demoUser, token: "demo_token", status: "signedIn", error: null });
      return demoUser;
    }
    try {
      const { user, token } = await authApi.login(credentials);
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
      set({ user, token, status: "signedIn", error: null });
      return user;
    } catch (e) {
      set({ status: "signedOut", error: e.message });
      throw e;
    }
  },

  register: async (data) => {
    set({ status: "loading", error: null });
    if (process.env.EXPO_PUBLIC_USE_MOCKS === "true") {
      const demoUser = {
        id: "demo_user_1",
        fullName: data.fullName || "Demo User",
        phone: data.phone,
        role: data.role || "CLIENT",
      };
      set({ user: demoUser, token: "demo_token", status: "signedIn", error: null });
      return demoUser;
    }
    try {
      const { user, token } = await authApi.register(data);
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
      set({ user, token, status: "signedIn", error: null });
      return user;
    } catch (e) {
      set({ status: "signedOut", error: e.message });
      throw e;
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    set({ user: null, token: null, status: "signedOut", error: null });
  },
}));
