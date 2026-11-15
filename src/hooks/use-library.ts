import { getMySongsApi } from "@/services/artistApi";
import { getListeningHistoryApi } from "@/services/songApi";
import { useAuthStore } from "@/store/auth.store";
import type { Song } from "@/types/song";
import { useQuery } from "@tanstack/react-query";

export function useHistory() {
  const user = useAuthStore((s) => s.user);

  return useQuery({
    queryKey: ["history", user?.id],
    queryFn: async (): Promise<Song[]> => {
      const rows = await getListeningHistoryApi();
      return rows.map((r) => r.song);
    },
    enabled: !!user,
  });
}

export function useMySongs() {
  const user = useAuthStore((s) => s.user);
  const isArtist = user?.role === "ARTIST";

  return useQuery({
    queryKey: ["my-songs", user?.id],
    queryFn: getMySongsApi,
    enabled: !!user && isArtist,
  });
}