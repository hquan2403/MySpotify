import CoverImage from "@/components/ui/CoverImage";
import type { PlaylistSummary } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

export function PlaylistRow({ playlist, onPress }: { playlist: PlaylistSummary; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="mb-4 flex-row items-center gap-3 active:opacity-70">
      <CoverImage uri={playlist.coverUrl} size={56} />
      <View className="flex-1">
        <Text className="font-semibold text-white" numberOfLines={1}>{playlist.name}</Text>
        <Text className="text-sm text-neutral-400">
          {playlist.songCount} bài hát • {playlist.isPublic ? "Công khai" : "Riêng tư"}
        </Text>
      </View>
    </Pressable>
  );
}

export function CreatePlaylistRow({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="mb-4 flex-row items-center gap-3 active:opacity-70">
      <View className="h-14 w-14 items-center justify-center rounded bg-neutral-700">
        <Ionicons name="add" size={28} color="#fff" />
      </View>
      <Text className="font-semibold text-white">Tạo playlist mới</Text>
    </Pressable>
  );
}
