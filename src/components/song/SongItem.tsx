import LikeButton from "@/components/song/LikeButton";
import CoverImage from "@/components/ui/CoverImage";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { usePlaylistPickerStore } from "@/store/playlist-picker.store";
import { getArtistLabel, Song } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

type Props = {
  song: Song;
  isPlaying?: boolean; // bài đang phát thì tô màu xanh
  onPress?: (song: Song) => void;
  onMorePress?: (song: Song) => void;
};

export default function SongItem({ song, isPlaying, onPress, onMorePress }: Props) {
  
  const openPicker = usePlaylistPickerStore((s) => s.open);
  const requireAuth = useRequireAuth();
  
  return (
    <Pressable onPress={() => onPress?.(song)} className="flex-row items-center gap-3 py-2 active:opacity-70">
      <CoverImage uri={song.coverUrl} size={48} />
      <View className="flex-1">
        <Text className={`font-semibold ${isPlaying ? "text-green-500" : "text-white"}`} numberOfLines={1}>
          {song.title}
        </Text>
        <Text className="text-sm text-neutral-400" numberOfLines={1}>
          {getArtistLabel(song)}
        </Text>
      </View>
      <LikeButton song={song} />
      <Pressable onPress={() => requireAuth(() => openPicker(song))} hitSlop={10}>
        <Ionicons name="add-circle-outline" size={22} color="#b3b3b3" />
      </Pressable>
      {onMorePress && (
        <Pressable onPress={() => onMorePress(song)} hitSlop={10}>
          <Ionicons name="ellipsis-vertical" size={18} color="#b3b3b3" />
        </Pressable>
      )}
    </Pressable>
  );
}