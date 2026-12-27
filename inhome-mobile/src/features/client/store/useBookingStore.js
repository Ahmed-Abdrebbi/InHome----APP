import { create } from "zustand";

const INITIAL_DRAFT = {
  categoryId: "plumbing",
  address: "Casablanca, Racine",
  latitude: 33.5881,
  longitude: -7.6324,
  proposedPrice: 80,
  description: "",
  tier: "STANDARD",
};

export const useBookingStore = create((set) => ({
  draft: { ...INITIAL_DRAFT },
  activeBooking: null,

  updateDraft: (fields) =>
    set((state) => ({ draft: { ...state.draft, ...fields } })),
  setActiveBooking: (activeBooking) => set({ activeBooking }),
  resetBooking: () => set({ draft: { ...INITIAL_DRAFT }, activeBooking: null }),
}));
