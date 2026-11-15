import { create } from "zustand";

type State = { visible: boolean; open: () => void; close: () => void };

export const useAuthPromptStore = create<State>((set) => ({
  visible: false,
  open: () => set({ visible: true }),
  close: () => set({ visible: false }),
}));