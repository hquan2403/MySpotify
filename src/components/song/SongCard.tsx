import CoverImage from "@/components/ui/CoverImage";
import { getArtistLabel, Song } from "@/types/song";
import { Pressable, Text } from "react-native";

type Props = { song: Song; size?: number; onPress?: (song: Song) => void };

export default function SongCard({ song, size = 144, onPress }: Props) {
  return (
    <Pressable onPress={() => onPress?.(song)} style={{ width: size }} className="gap-2 active:opacity-70">
      <CoverImage uri={song.coverUrl} size={size} />
      <Text className="font-semibold text-white" numberOfLines={1}>{song.title}</Text>
      <Text className="text-xs text-neutral-400" numberOfLines={1}>{getArtistLabel(song)}</Text>
    </Pressable>
  );
}