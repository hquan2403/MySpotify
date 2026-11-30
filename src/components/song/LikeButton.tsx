import { useRequireAuth } from "@/hooks/use-require-auth";
import { useFavoritesStore } from "@/store/favorites.store";
import type { Song } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { Alert, Pressable } from "react-native";

export default function LikeButton({ song, size = 22 }: { song: Song; size?: number }) {
  const requireAuth = useRequireAuth();
  const liked = useFavoritesStore((s) => s.songs.some((x) => x.id === song.id));
  const toggle = useFavoritesStore((s) => s.toggle);

  async function toggleLike() {
    try {
      await toggle(song);
    } catch (e: any) {
      const msg =
        e?.message === "Maximum 200 songs per playlist"
          ? "Danh sách yêu thích đã đủ 200 bài."
          : e?.message === "Maximum 50 playlists per account"
          ? "Bạn đã có tối đa 50 playlist."
          : e?.message ?? "Không thực hiện được, vui lòng thử lại.";
      Alert.alert("Lỗi", msg);
    }
  }

  return (
    <Pressable onPress={() => requireAuth(toggleLike)} hitSlop={10}>
      <Ionicons name={liked ? "heart" : "heart-outline"} size={size} color={liked ? "#22c55e" : "#b3b3b3"} />
    </Pressable>
  );
}