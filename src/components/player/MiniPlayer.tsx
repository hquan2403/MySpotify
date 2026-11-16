import LikeButton from "@/components/song/LikeButton";
import CoverImage from "@/components/ui/CoverImage";
import { useCoverColor } from "@/hooks/use-cover-color";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { usePlaylistPickerStore } from "@/store/playlist-picker.store";
import { getArtistLabel, Song } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

type Props = {
  song: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  onPlayPause: () => void;
  onPress?: () => void;
};

export default function MiniPlayer({ song, isPlaying, position, duration, onPlayPause, onPress }: Props) {
  const color = useCoverColor(song?.coverUrl, song?.id);
  const openPicker = usePlaylistPickerStore((s) => s.open);
  const requireAuth = useRequireAuth();

  if (!song) return null;
  const ratio = duration > 0 ? Math.min(1, position / duration) : 0;

  return (
    <Pressable onPress={onPress} style={{ backgroundColor: color }} className="mx-2 overflow-hidden rounded-lg">
      <View className="flex-row items-center gap-3 p-2">
        <CoverImage uri={song.coverUrl} size={40} />
        <View className="flex-1">
          <Text className="font-semibold text-white" numberOfLines={1}>{song.title}</Text>
          <Text className="text-xs text-white/70" numberOfLines={1}>{getArtistLabel(song)}</Text>
        </View>

        <LikeButton song={song} size={22} />

        <Pressable onPress={() => requireAuth(() => openPicker(song))} hitSlop={10}>
          <Ionicons name="add-circle-outline" size={24} color="#fff" />
        </Pressable>

        <Pressable onPress={onPlayPause} hitSlop={10} className="pl-1 pr-2">
          <Ionicons name={isPlaying ? "pause" : "play"} size={26} color="#fff" />
        </Pressable>
      </View>
      <View className="h-0.5 bg-white/20">
        <View style={{ width: `${ratio * 100}%` }} className="h-0.5 bg-white" />
      </View>
    </Pressable>
  );
}