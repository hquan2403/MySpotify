import { getSongsApi } from "@/services/songApi";
import { useAuthStore } from "@/store/auth.store";
import type { Song } from "@/types/song";
import { useQuery } from "@tanstack/react-query";

export function useSongs(size = 20) {
  const user = useAuthStore((s) => s.user);

  return useQuery({
    queryKey: ["songs", size, !!user],
    queryFn: async (): Promise<Song[]> => {
      const data = await getSongsApi({ page: 0, size });
      return data?.content ?? [];
    },
    enabled: !!user, // API cần đăng nhập
  });
}