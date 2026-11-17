import StatusBadge from "@/components/studio/StatusBadge";
import CoverImage from "@/components/ui/CoverImage";
import EmptyState from "@/components/ui/EmptyState";
import FilterChips from "@/components/ui/FilterChips";
import Skeleton from "@/components/ui/Skeleton";
import { useMySongs } from "@/hooks/use-library";
import { fromApiDateTime } from "@/hooks/use-studio";
import { useAuthStore } from "@/store/auth.store";
import type { SongManage } from "@/types/api";
import { getArtistLabel } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Filter = "all" | "published" | "scheduled" | "PENDING" | "REJECTED" | "HIDDEN";

function matches(s: SongManage, f: Filter) {
  if (f === "all") return s.status !== "DELETED";
  if (f === "published") return s.status === "APPROVED" && s.released;
  if (f === "scheduled") return s.status === "APPROVED" && !s.released;
  return s.status === f;
}

export default function Studio() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isArtist = user?.role === "ARTIST";
  const { data = [], isLoading, isError, error, refetch, isRefetching } = useMySongs();
  const [filter, setFilter] = useState<Filter>("all");

  // Tab bị ẩn với người không phải nghệ sĩ, nhưng vẫn chặn nếu vào bằng link
  if (!isArtist) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
        <EmptyState icon="lock-closed-outline" title="Chỉ dành cho nghệ sĩ"
          description="Đăng ký hồ sơ nghệ sĩ trong mục Tài khoản để đăng và quản lý nhạc." />
      </SafeAreaView>
    );
  }

  const count = (f: Filter) => data.filter((s) => matches(s, f)).length;
  const filters = [
    { key: "all", label: `Tất cả (${count("all")})` },
    { key: "published", label: `Đã phát hành (${count("published")})` },
    { key: "scheduled", label: `Hẹn giờ (${count("scheduled")})` },
    { key: "PENDING", label: `Chờ duyệt (${count("PENDING")})` },
    { key: "REJECTED", label: `Bị từ chối (${count("REJECTED")})` },
    { key: "HIDDEN", label: `Đã ẩn (${count("HIDDEN")})` },
  ];
  const songs = data.filter((s) => matches(s, filter));
  const totalPlays = data.reduce((sum, s) => sum + (s.playCount ?? 0), 0);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
      <FlatList
        data={isLoading ? [] : songs}
        keyExtractor={(s) => String(s.id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 140 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor="#fff" />}
        ListHeaderComponent={
          <View className="mb-4 gap-4">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-3xl font-bold text-white">Quản lý nhạc</Text>
                {!isLoading && (
                  <Text className="text-sm text-neutral-400">
                    {count("all")} bài hát • {totalPlays.toLocaleString("vi-VN")} lượt nghe
                  </Text>
                )}
              </View>
              <Pressable
                onPress={() => router.push("/studio/upload")}
                className="flex-row items-center gap-1 rounded-full bg-green-500 px-4 py-2 active:bg-green-600"
              >
                <Ionicons name="cloud-upload-outline" size={18} color="#000" />
                <Text className="font-bold text-black">Đăng bài</Text>
              </Pressable>
            </View>

            <FilterChips options={filters} value={filter} onChange={(k) => setFilter(k as Filter)} />

            {isLoading && (
              <View className="gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} className="flex-row items-center gap-3">
                    <Skeleton width={56} height={56} />
                    <View className="flex-1 gap-2">
                      <Skeleton width="60%" />
                      <Skeleton width="30%" height={12} />
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          isLoading ? undefined : isError ? (
            <EmptyState icon="alert-circle-outline" title="Không tải được bài hát"
              description={(error as Error)?.message} actionLabel="Thử lại" onActionPress={() => { refetch(); }} />
          ) : (
            <EmptyState icon="musical-notes-outline"
              title={filter === "all" ? "Bạn chưa đăng bài hát nào" : "Không có bài hát nào ở mục này"}
              description={filter === "all" ? "Bấm “Đăng bài” để tải bài hát đầu tiên lên." : undefined} />
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: "/studio/[id]", params: { id: String(item.id) } })}
            className="mb-3 flex-row items-center gap-3 rounded-lg p-1 active:bg-white/10"
          >
            <CoverImage uri={item.coverUrl} size={56} />
            <View className="flex-1 gap-1">
              <Text className="font-semibold text-white" numberOfLines={1}>{item.title}</Text>
              <Text className="text-xs text-neutral-400" numberOfLines={1}>
                {getArtistLabel(item)} • {(item.playCount ?? 0).toLocaleString("vi-VN")} lượt nghe
              </Text>
              <View className="flex-row items-center gap-2">
                <StatusBadge song={item} />
                {item.status === "APPROVED" && !item.released && !!item.releaseAt && (
                  <Text className="text-xs text-neutral-400">{fromApiDateTime(item.releaseAt)}</Text>
                )}
              </View>
              {item.status === "REJECTED" && !!item.rejectReason && (
                <Text className="text-xs text-red-400" numberOfLines={2}>Lý do: {item.rejectReason}</Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={18} color="#6b7280" />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}
