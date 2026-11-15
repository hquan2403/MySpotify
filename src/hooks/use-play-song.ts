import { usePlayerStore } from "@/store/player.store";
import type { Song } from "@/types/song";
import { useCallback } from "react";

// Dùng: const play = usePlaySong();  play(songs, song)
export function usePlaySong() {
  const playQueue = usePlayerStore((s) => s.playQueue);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  return useCallback(
    (songs: Song[], song: Song) => {
      const current = usePlayerStore.getState().current;
      // Bấm lại đúng bài đang phát thì chỉ tạm dừng/tiếp tục
      if (current?.id === song.id) return togglePlay();

      const index = Math.max(0, songs.findIndex((s) => s.id === song.id));
      playQueue(songs, index);
    },
    [playQueue, togglePlay]
  );
}