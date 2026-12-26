import { create } from "zustand";

export const useSettingsStore = create((set) => ({
  hasSeenOnboarding: false,
  language: "fr",
  activeMode: "client", // 'client' | 'worker'

  setHasSeenOnboarding: (value) => set({ hasSeenOnboarding: value }),
  setLanguage: (language) => set({ language }),
  setActiveMode: (activeMode) => set({ activeMode }),
}));
