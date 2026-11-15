import { searchSongsApi } from "@/services/songApi";
import { useAuthStore } from "@/store/auth.store";
import { useInfiniteQuery } from "@tanstack/react-query";

export function useSearchSongs(keyword: string, size = 20) {
  const user = useAuthStore((s) => s.user);
  const q = keyword.trim();

  return useInfiniteQuery({
    queryKey: ["search-songs", q, size],
    queryFn: ({ pageParam }) => searchSongsApi({ keyword: q, page: pageParam, size }),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.page + 1 < last.totalPages ? last.page + 1 : undefined),
    enabled: !!user && q.length > 0,
  });
}