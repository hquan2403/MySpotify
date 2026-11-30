import SongList from "@/components/song/SongList";
import Avatar from "@/components/ui/Avatar";
import EmptyState from "@/components/ui/EmptyState";
import { usePlaySong } from "@/hooks/use-play-song";
import { getArtistPageApi } from "@/services/songApi";
import { usePlayerStore } from "@/store/player.store";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ArtistDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const play = usePlaySong();
  const currentId = usePlayerStore((s) => s.current?.id);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["artist", id],
    queryFn: () => getArtistPageApi(id),
    enabled: !!id,
  });

  const songs = data?.songs.content ?? [];
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
      <View className="px-4 py-2">
        <Pressable onPress={goBack} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color="#fff" />
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#fff" className="mt-10" />
      ) : isError || !data ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Không mở được trang nghệ sĩ"
          description={(error as Error)?.message}
          actionLabel="Thử lại"
          onActionPress={() => { refetch(); }}
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: 120 }}>
          <View className="items-center gap-2">
            <Avatar uri={data.avatarUrl} name={data.artistName} size={120} />
            <Text className="text-2xl font-bold text-white">{data.artistName}</Text>
            {!!data.bio && <Text className="text-center text-neutral-400">{data.bio}</Text>}
          </View>

          <View className="gap-3">
            <Text className="text-lg font-bold text-white">Bài hát</Text>
            {songs.length === 0 ? (
              <Text className="text-neutral-400">Nghệ sĩ chưa có bài hát nào.</Text>
            ) : (
              <SongList songs={songs} currentSongId={currentId} onSongPress={(s) => play(songs, s)} />
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
