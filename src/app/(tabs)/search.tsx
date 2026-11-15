import SongItem from "@/components/song/SongItem";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { usePlaySong } from "@/hooks/use-play-song";
import { useSearchSongs } from "@/hooks/use-search-songs";
import { useAuthStore } from "@/store/auth.store";
import { usePlayerStore } from "@/store/player.store";
import type { Song } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Search() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const play = usePlaySong();
  const currentId = usePlayerStore((s) => s.current?.id);

  const [text, setText] = useState("");
  const keyword = useDebounce(text, 400);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSearchSongs(keyword);

  const songs: Song[] = data?.pages.flatMap((p) => p.content) ?? [];
  const total = data?.pages[0]?.totalElements ?? 0;
  const hasKeyword = keyword.trim().length > 0;
  // Đang gõ nhưng chưa kịp gửi yêu cầu
  const waiting = text.trim() !== keyword.trim();

  function playSong(song: Song) {
    console.log("Phát:", song.title, song.audioUrl); // bước sau: nối trình phát
  }

  function renderBody() {
    if (!user) {
      return (
        <EmptyState
          title="Đăng nhập để tìm kiếm"
          description="Bạn cần đăng nhập để tìm bài hát và nghệ sĩ."
          actionLabel="Đăng nhập"
          onActionPress={() => router.push("/login")}
        />
      );
    }

    if (!hasKeyword) {
      return (
        <EmptyState
          icon="search-outline"
          title="Tìm bài hát, nghệ sĩ"
          description="Nhập tên bài hát hoặc tên nghệ sĩ để bắt đầu."
        />
      );
    }

    if (isLoading || waiting) {
      return (
        <View className="gap-4 px-4 pt-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} className="flex-row items-center gap-3">
              <Skeleton width={48} height={48} />
              <View className="flex-1 gap-2">
                <Skeleton width="60%" />
                <Skeleton width="40%" height={12} />
              </View>
            </View>
          ))}
        </View>
      );
    }

    if (isError) {
      return (
        <EmptyState
          icon="alert-circle-outline"
          title="Không tìm kiếm được"
          description={(error as Error)?.message}
          actionLabel="Thử lại"
          onActionPress={() => refetch()}
        />
      );
    }

    return null;
  }

  const body = renderBody();

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
      <View className="gap-4 p-4 pb-2">
        <Text className="text-3xl font-bold text-white">Tìm kiếm</Text>

        <View className="h-12 flex-row items-center gap-2 rounded-md bg-white px-3">
          <Ionicons name="search" size={22} color="#121212" />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Bạn muốn nghe gì?"
            placeholderTextColor="#6b7280"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            className="flex-1 text-base text-black"
          />
          {text.length > 0 && (
            <Pressable onPress={() => setText("")} hitSlop={10}>
              <Ionicons name="close-circle" size={20} color="#6b7280" />
            </Pressable>
          )}
        </View>

        {user && hasKeyword && !isLoading && !waiting && !isError && songs.length > 0 && (
          <Text className="text-sm text-neutral-400">{total} kết quả</Text>
        )}
      </View>

      {body ? (
        body
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => String(item.id)}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
          renderItem={({ item }) => (
            <SongItem song={item} isPlaying={item.id === currentId} onPress={(s) => play(songs, s)} />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="sad-outline"
              title="Không tìm thấy kết quả"
              description={`Không có bài hát nào khớp với "${keyword.trim()}".`}
            />
          }
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator color="#fff" className="py-4" /> : undefined
          }
        />
      )}
    </SafeAreaView>
  );
}