import PostCard from "@/components/post/PostCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import FilterChips from "@/components/ui/FilterChips";
import Skeleton from "@/components/ui/Skeleton";
import { PostListKind, usePosts } from "@/hooks/use-posts";
import { useAuthStore } from "@/store/auth.store";
import { postError } from "@/utils/post";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Tab "Bài đăng": mọi người xem bảng tin; nghệ sĩ có thêm "Bài của tôi" và nút đăng bài
export default function PostsTab() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isArtist = user?.role === "ARTIST";

  const [kind, setKind] = useState<PostListKind>("feed");
  const showing: PostListKind = isArtist ? kind : "feed";
  const q = usePosts(showing);

  // API bài đăng bắt buộc đăng nhập
  if (!user) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
        <View className="p-4">
          <Text className="text-3xl font-bold text-white">Bài đăng</Text>
        </View>
        <EmptyState icon="newspaper-outline" title="Đăng nhập để xem bài đăng"
          description="Cập nhật tin mới, ảnh hậu trường từ các nghệ sĩ." />
        <View className="gap-3 px-6">
          <Button title="Đăng nhập" onPress={() => router.push("/login")} />
        </View>
      </SafeAreaView>
    );
  }

  const filters = [
    { key: "feed", label: "Bảng tin" },
    { key: "mine", label: "Bài của tôi" },
  ];

  const header = (
    <View className="mb-4 gap-4">
      <Text className="text-3xl font-bold text-white">Bài đăng</Text>

      {isArtist && (
        <>
          <Pressable
            onPress={() => router.push("/post/create")}
            className="flex-row items-center gap-3 rounded-xl bg-neutral-800 p-3 active:opacity-80"
          >
            <View className="h-10 w-10 items-center justify-center rounded-full bg-green-500">
              <Ionicons name="add" size={24} color="#000" />
            </View>
            <Text className="flex-1 text-neutral-400">Chia sẻ điều gì đó với người nghe...</Text>
            <Ionicons name="images-outline" size={22} color="#9ca3af" />
          </Pressable>
          <FilterChips options={filters} value={kind} onChange={(k) => setKind(k as PostListKind)} />
        </>
      )}

      {q.isLoading && [0, 1].map((i) => (
        <View key={i} className="gap-3 rounded-2xl border border-neutral-700 bg-[#1c1c1c] p-4">
          <View className="flex-row items-center gap-3">
            <Skeleton width={40} height={40} radius={20} />
            <Skeleton width="40%" />
          </View>
          <Skeleton width="90%" />
          <Skeleton width="70%" />
        </View>
      ))}
    </View>
  );

  let empty;
  if (q.isLoading) empty = undefined;
  else if (q.isError) {
    empty = (
      <EmptyState icon="alert-circle-outline" title="Không tải được bài đăng"
        description={postError((q.error as Error)?.message)} actionLabel="Thử lại" onActionPress={() => { q.refetch(); }} />
    );
  } else if (showing === "mine") {
    empty = (
      <EmptyState icon="newspaper-outline" title="Bạn chưa đăng bài nào"
        description="Bài viết và ảnh bạn đăng sẽ hiện ngay trên bảng tin của mọi người."
        actionLabel="Đăng bài đầu tiên" onActionPress={() => router.push("/post/create")} />
    );
  } else {
    empty = (
      <EmptyState icon="newspaper-outline" title="Chưa có bài đăng nào"
        description="Bài đăng của các nghệ sĩ sẽ hiện ở đây." />
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
      <FlatList
        data={q.posts}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        renderItem={({ item }) => <PostCard post={item} />}
        onEndReached={() => { if (q.hasNextPage && !q.isFetchingNextPage) q.fetchNextPage(); }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color="#fff" /> : undefined}
        refreshControl={
          <RefreshControl
            refreshing={q.isRefetching && !q.isFetchingNextPage}
            onRefresh={() => { q.refetch(); }}
            tintColor="#fff"
          />
        }
      />
    </SafeAreaView>
  );
}
