import CoverImage from "@/components/ui/CoverImage";
import { useDebounce } from "@/hooks/use-debounce";
import { searchSongsApi } from "@/services/songApi";
import { getArtistLabel, type Song } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";

type Props = {
  selectedIds: (number | string)[];
  onPick: (song: Song) => void;
};

export default function SongSearchPicker({ selectedIds, onPick }: Props) {
  const [text, setText] = useState("");
  const keyword = useDebounce(text, 400).trim();

  const { data, isFetching } = useQuery({
    queryKey: ["picker-search", keyword],
    queryFn: () => searchSongsApi({ keyword, page: 0, size: 10 }),
    enabled: keyword.length > 0,
  });
  const songs = data?.content ?? [];

  return (
    <View className="gap-3">
      <View className="h-11 flex-row items-center gap-2 rounded-md bg-neutral-800 px-3">
        <Ionicons name="search" size={20} color="#9ca3af" />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Tìm bài hát để thêm..."
          placeholderTextColor="#6b7280"
          autoCapitalize="none"
          className="flex-1 text-white"
        />
        {isFetching && <ActivityIndicator size="small" color="#fff" />}
      </View>

      {keyword.length > 0 && !isFetching && songs.length === 0 && (
        <Text className="text-neutral-400">Không tìm thấy bài hát.</Text>
      )}

      {songs.map((song) => {
        const picked = selectedIds.some((id) => String(id) === String(song.id));
        return (
          <Pressable
            key={song.id}
            onPress={() => onPick(song)}
            className="flex-row items-center gap-3 active:opacity-70"
          >
            <CoverImage uri={song.coverUrl} size={44} />
            <View className="flex-1">
              <Text className={`font-semibold ${picked ? "text-green-500" : "text-white"}`} numberOfLines={1}>
                {song.title}
              </Text>
              <Text className="text-xs text-neutral-400" numberOfLines={1}>{getArtistLabel(song)}</Text>
            </View>
            <Ionicons
              name={picked ? "checkmark-circle" : "add-circle-outline"}
              size={24}
              color={picked ? "#22c55e" : "#b3b3b3"}
            />
          </Pressable>
        );
      })}
    </View>
  );
}