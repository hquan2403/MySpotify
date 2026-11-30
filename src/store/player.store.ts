import { recordPlayApi } from "@/services/songApi";
import type { Song } from "@/types/song";
import { AudioPlayer, createAudioPlayer } from "expo-audio";
import { create } from "zustand";

type Repeat = "off" | "all" | "one";

type PlayerState = {
  queue: Song[];
  index: number;
  current: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  shuffle: boolean;
  repeat: Repeat;

  playQueue: (songs: Song[], startIndex: number) => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  stop: () => void;
};

export const usePlayerStore = create<PlayerState>((set, get) => {
  // Tạo trình phát lười (chỉ khi cần), tránh chạy lúc SSR
  let player: AudioPlayer | null = null;

  function getPlayer(): AudioPlayer {
    if (player) return player;
    const p = createAudioPlayer(null);

    p.addListener("playbackStatusUpdate", (status) => {
      const d = Number.isFinite(status.duration) && status.duration > 0 ? status.duration : get().duration;
      const t = Number.isFinite(status.currentTime) ? status.currentTime : 0;
      set({ isPlaying: status.playing, position: t, duration: d });

      if (status.didJustFinish) {
        if (get().repeat === "one") {
          p.seekTo(0);
          p.play();
        } else {
          goNext(true);
        }
      }
    });

    player = p;
    return p;
  }

  function load(index: number) {
    const song = get().queue[index];
    if (!song || !song.audioUrl) return;

    const p = getPlayer();
    set({ index, current: song, position: 0, duration: song.durationSeconds ?? 0, isPlaying: true });
    p.replace({ uri: song.audioUrl });
    p.play();
    recordPlayApi(song.id).catch(() => {});
  }

  function pickNextIndex(): number | null {
    const { queue, index, shuffle } = get();
    if (queue.length === 0) return null;
    if (shuffle && queue.length > 1) {
      let r = index;
      while (r === index) r = Math.floor(Math.random() * queue.length);
      return r;
    }
    return index + 1 < queue.length ? index + 1 : null;
  }

  function goNext(auto: boolean) {
    const { repeat, queue } = get();
    const n = pickNextIndex();
    if (n !== null) return load(n);
    if (repeat === "all" && queue.length > 0) return load(0);
    if (auto && player) {
      player.pause();
      player.seekTo(0);
      set({ isPlaying: false, position: 0 });
    }
  }

  return {
    queue: [],
    index: 0,
    current: null,
    isPlaying: false,
    position: 0,
    duration: 0,
    shuffle: false,
    repeat: "off",

    playQueue(songs, startIndex) {
      set({ queue: songs });
      load(startIndex);
    },

    togglePlay() {
      if (!get().current || !player) return;
      if (player.playing) player.pause();
      else player.play();
    },

    next() {
      goNext(false);
    },

    previous() {
      const { position, index, queue } = get();
      if (position > 3 || index === 0) {
        player?.seekTo(0);
        return;
      }
      if (queue.length > 0) load(index - 1);
    },

    seek(seconds) {
      if (!Number.isFinite(seconds)) return;
      const s = Math.max(0, seconds);
      player?.seekTo(s);
      set({ position: s });
    },

    // Dừng hẳn và xóa hàng đợi (dùng khi đăng xuất)
    stop() {
      player?.pause();
      set({ queue: [], index: 0, current: null, isPlaying: false, position: 0, duration: 0 });
    },

    // Shuffle và repeat chỉ bật 1 trong 2: bật cái này thì tắt cái kia
    toggleShuffle() {
      set((s) => (s.shuffle ? { shuffle: false } : { shuffle: true, repeat: "off" }));
    },

    toggleRepeat() {
      set((s) => {
        const repeat: Repeat = s.repeat === "off" ? "all" : s.repeat === "all" ? "one" : "off";
        return repeat === "off" ? { repeat } : { repeat, shuffle: false };
      });
    },
  };
});