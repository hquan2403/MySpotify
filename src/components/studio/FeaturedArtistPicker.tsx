import { useDebounce } from "@/hooks/use-debounce";
import { searchArtistsApi } from "@/services/artistApi";
import type { ArtistSummary } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";

type Props = { value: ArtistSummary[]; onChange: (next: ArtistSummary[]) => void };

// Tìm và chọn nghệ sĩ góp giọng (feat)
export default function FeaturedArtistPicker({ value, onChange }: Props) {
  const [keyword, setKeyword] = useState("");
  const q = useDebounce(keyword.trim(), 350);

  const { data = [], isFetching } = useQuery({
    queryKey: ["search-artists", q],
    queryFn: () => searchArtistsApi(q),
    enabled: q.length > 0,
  });

  const selectedIds = new Set(value.map((a) => String(a.id)));
  const results = data.filter((a) => !selectedIds.has(String(a.id)));

  return (
    <View className="gap-2">
      <Text className="font-semibold text-white">Nghệ sĩ góp giọng (feat)</Text>

      {value.length > 0 && (
        <View className="flex-row flex-wrap gap-2">
          {value.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => onChange(value.filter((x) => String(x.id) !== String(a.id)))}
              className="flex-row items-center gap-1 rounded-full bg-neutral-700 py-1.5 pl-3 pr-2"
            >
              <Text className="text-sm text-white">{a.artistName}</Text>
              <Ionicons name="close" size={16} color="#d4d4d4" />
            </Pressable>
          ))}
        </View>
      )}

      <View className="h-12 flex-row items-center gap-2 rounded-md bg-neutral-800 px-3">
        <Ionicons name="search" size={18} color="#9ca3af" />
        <TextInput
          value={keyword}
          onChangeText={setKeyword}
          placeholder="Tìm tên nghệ sĩ…"
          placeholderTextColor="#6b7280"
          autoCapitalize="none"
          className="flex-1 text-white"
        />
        {isFetching && <ActivityIndicator size="small" color="#fff" />}
      </View>

      {q.length > 0 && !isFetching && results.length === 0 && (
        <Text className="text-sm text-neutral-500">Không tìm thấy nghệ sĩ.</Text>
      )}

      {results.slice(0, 6).map((a) => (
        <Pressable
          key={a.id}
          onPress={() => { onChange([...value, a]); setKeyword(""); }}
          className="flex-row items-center gap-3 rounded-md px-1 py-2 active:bg-white/10"
        >
          <View className="h-8 w-8 items-center justify-center rounded-full bg-neutral-700">
            <Text className="font-bold text-white">{a.artistName?.[0]?.toUpperCase()}</Text>
          </View>
          <Text className="flex-1 text-white">{a.artistName}</Text>
          <Ionicons name="add-circle-outline" size={22} color="#1ed760" />
        </Pressable>
      ))}
    </View>
  );
}
