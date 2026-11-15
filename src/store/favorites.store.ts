import {
    addSongToPlaylistApi,
    createPlaylistApi,
    getMyPlaylistsApi,
    getPlaylistApi,
    removeSongFromPlaylistApi,
} from "@/services/playlistApi";
import type { Song } from "@/types/song";
import { create } from "zustand";

export const FAV_NAME = "Bài hát đã thích";

type State = {
  playlistId: number | null;
  songs: Song[]; // mới thích nằm đầu
  loaded: boolean;
  busy: boolean;
  load: () => Promise<void>;
  reset: () => void;
  toggle: (song: Song) => Promise<void>;
};

export const useFavoritesStore = create<State>((set, get) => ({
  playlistId: null,
  songs: [],
  loaded: false,
  busy: false,

  async load() {
    try {
      const list = await getMyPlaylistsApi();
      const fav = list.find((p) => p.name === FAV_NAME);
      if (!fav) return set({ playlistId: null, songs: [], loaded: true });
      const detail = await getPlaylistApi(fav.id);
      // server xếp bài thêm trước đứng trước → đảo lại để bài mới thích lên đầu
      set({
        playlistId: fav.id,
        songs: detail.songs.map((i) => i.song).reverse(),
        loaded: true,
      });
    } catch {
      set({ loaded: true });
    }
  },

  reset() {
    set({ playlistId: null, songs: [], loaded: false, busy: false });
  },

  async toggle(song) {
    if (get().busy) return; // chặn bấm liên tục
    const prev = get().songs;
    const liked = prev.some((s) => s.id === song.id);

    // cập nhật giao diện ngay (optimistic)
    set({ busy: true, songs: liked ? prev.filter((s) => s.id !== song.id) : [song, ...prev] });

    try {
      const { playlistId } = get();
      if (liked) {
        if (playlistId) await removeSongFromPlaylistApi(playlistId, Number(song.id));
      } else if (playlistId) {
        await addSongToPlaylistApi(playlistId, Number(song.id));
      } else {
        const created = await createPlaylistApi({
          name: FAV_NAME,
          songIds: [Number(song.id)],
          isPublic: false,
        });
        set({ playlistId: created.id });
      }
    } catch (e) {
      set({ songs: prev }); // lỗi → hoàn lại
      throw e;
    } finally {
      set({ busy: false });
    }
  },
}));