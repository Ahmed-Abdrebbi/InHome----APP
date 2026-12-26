import { create } from "zustand";

export const useWorkerStore = create((set) => ({
  isOnline: true,
  profile: null,
  nearbyRequests: [],
  earnings: null,
  commissions: null,

  setIsOnline: (isOnline) => set({ isOnline }),
  setProfile: (profile) => set({ profile }),
  setNearbyRequests: (nearbyRequests) => set({ nearbyRequests }),
  setEarnings: (earnings) => set({ earnings }),
  setCommissions: (commissions) => set({ commissions }),
}));
