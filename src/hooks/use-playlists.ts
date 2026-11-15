import { getMyPlaylistsApi, getPlaylistApi } from "@/services/playlistApi";
import { useAuthStore } from "@/store/auth.store";
import { useQuery } from "@tanstack/react-query";

export function useMyPlaylists() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ["playlists", user?.id],
    queryFn: getMyPlaylistsApi,
    enabled: !!user,
  });
}

export function usePlaylist(id: number) {
  return useQuery({
    queryKey: ["playlist", id],
    queryFn: () => getPlaylistApi(id),
    enabled: Number.isFinite(id),
  });
}

export function playlistError(message?: string) {
  const map: Record<string, string> = {
    "Song is already in this playlist": "Bài hát đã có trong playlist.",
    "Maximum 200 songs per playlist": "Playlist đã đủ 200 bài.",
    "Maximum 50 playlists per account": "Bạn chỉ tạo được tối đa 50 playlist.",
    "Song does not exist": "Bài hát không còn khả dụng.",
    "Name is required": "Vui lòng nhập tên playlist.",
    "Name must not exceed 100 characters": "Tên tối đa 100 ký tự.",
    "Description must not exceed 300 characters": "Mô tả tối đa 300 ký tự.",
    "At least 1 song is required": "Vui lòng chọn ít nhất 1 bài hát.",
    "Image must not exceed 2MB": "Ảnh tối đa 2MB.",
    "Data already exists": "Bài hát đã có trong playlist.",
  };
  if (message?.startsWith("Song does not exist")) return "Có bài hát không còn khả dụng.";
  return (message && map[message]) || message || "Có lỗi xảy ra, vui lòng thử lại.";
}