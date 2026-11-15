import type { Song } from "@/types/song";
import { create } from "zustand";

type State = { song: Song | null; open: (song: Song) => void; close: () => void };

export const usePlaylistPickerStore = create<State>((set) => ({
  song: null,
  open: (song) => set({ song }),
  close: () => set({ song: null }),
}));