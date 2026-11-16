import { getLyricsApi } from "@/services/songApi";
import { useQuery } from "@tanstack/react-query";

export function useLyrics(songId?: number | string | null) {
  return useQuery({
    queryKey: ["lyrics", songId],
    queryFn: () => getLyricsApi(songId as number),
    enabled: songId != null,
    staleTime: 5 * 60 * 1000,
  });
}