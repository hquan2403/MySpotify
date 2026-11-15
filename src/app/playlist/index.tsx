import CoverImage from "@/components/ui/CoverImage";
import EmptyState from "@/components/ui/EmptyState";
import { useMyPlaylists } from "@/hooks/use-playlists";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";

export default function PlaylistList() {
  const router = useRouter();
  const { data = [], isLoading, isError, error, refetch } = useMyPlaylists();

  if (isLoading) return <ActivityIndicator color="#fff" className="mt-10" />;
  if (isError)
    return (
      <EmptyState icon="alert-circle-outline" title="Không tải được playlist"
        description={(error as Error)?.message} actionLabel="Thử lại" onActionPress={() => { refetch(); }} />
    );

  return (
    <FlatList
      data={data}
      keyExtractor={(p) => String(p.id)}
      contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
      ListHeaderComponent={
        <Pressable onPress={() => router.push("/playlist/create")}
          className="mb-4 flex-row items-center gap-3 active:opacity-70">
          <View className="h-14 w-14 items-center justify-center rounded bg-neutral-700">
            <Ionicons name="add" size={28} color="#fff" />
          </View>
          <Text className="font-semibold text-white">Tạo playlist mới</Text>
        </Pressable>
      }
      ListEmptyComponent={
        <EmptyState icon="musical-notes-outline" title="Chưa có playlist nào"
          description="Tạo playlist để gom các bài hát bạn thích." />
      }
      renderItem={({ item }) => (
        <Pressable onPress={() => router.push(`/playlist/${item.id}`)}
          className="mb-4 flex-row items-center gap-3 active:opacity-70">
          <CoverImage uri={item.coverUrl} size={56} />
          <View className="flex-1">
            <Text className="font-semibold text-white" numberOfLines={1}>{item.name}</Text>
            <Text className="text-sm text-neutral-400">
              {item.songCount} bài hát • {item.isPublic ? "Công khai" : "Riêng tư"}
            </Text>
          </View>
        </Pressable>
      )}
    />
  );
}