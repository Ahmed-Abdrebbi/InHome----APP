import { create } from "zustand";

export const useTrackingStore = create((set) => ({
  activeJob: null,
  status: "MATCHED",
  workerLocation: null,

  setActiveJob: (activeJob) =>
    set({ activeJob, status: activeJob?.status || "MATCHED" }),
  setStatus: (status) => set({ status }),
  setWorkerLocation: (workerLocation) => set({ workerLocation }),
  resetTracking: () =>
    set({ activeJob: null, status: "MATCHED", workerLocation: null }),
}));
