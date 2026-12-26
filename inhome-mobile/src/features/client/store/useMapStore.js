import { create } from "zustand";

export const useMapStore = create((set) => ({
  selectedCategory: "plumbing",
  providers: [],

  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setProviders: (providers) => set({ providers }),
}));
