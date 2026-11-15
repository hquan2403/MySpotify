import CoverImage from "@/components/ui/CoverImage";
import { getArtistLabel, Song } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

type Props = {
  song: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  onPlayPause: () => void;
  onPress?: () => void; // mở màn hình phát toàn màn hình
};

export default function MiniPlayer({ song, isPlaying, position, duration, onPlayPause, onPress }: Props) {
  if (!song) return null;
  const ratio = duration > 0 ? Math.min(1, position / duration) : 0;

  return (
    <Pressable onPress={onPress} className="mx-2 overflow-hidden rounded-lg bg-neutral-800">
      <View className="flex-row items-center gap-3 p-2">
        <CoverImage uri={song.coverUrl} size={40} />
        <View className="flex-1">
          <Text className="font-semibold text-white" numberOfLines={1}>{song.title}</Text>
          <Text className="text-xs text-neutral-400" numberOfLines={1}>{getArtistLabel(song)}</Text>
        </View>
        <Pressable onPress={onPlayPause} hitSlop={10} className="px-2">
          <Ionicons name={isPlaying ? "pause" : "play"} size={26} color="#fff" />
        </Pressable>
      </View>
      <View className="h-0.5 bg-neutral-700">
        <View style={{ width: `${ratio * 100}%` }} className="h-0.5 bg-white" />
      </View>
    </Pressable>
  );
}