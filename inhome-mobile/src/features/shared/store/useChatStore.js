import { create } from "zustand";

export const useChatStore = create((set) => ({
  messages: [],

  setMessages: (messages) => set({ messages }),
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  resetChat: () => set({ messages: [] }),
}));
