import { create } from "zustand";

export const useOffersStore = create((set) => ({
  offers: [],
  acceptedOffer: null,

  setOffers: (offers) => set({ offers }),
  setAcceptedOffer: (acceptedOffer) => set({ acceptedOffer }),
  resetOffers: () => set({ offers: [], acceptedOffer: null }),
}));
