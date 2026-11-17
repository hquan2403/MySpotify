import { CreatePlaylistRow, PlaylistRow } from "@/components/playlist/PlaylistRow";
import SongItem from "@/components/song/SongItem";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import FilterChips from "@/components/ui/FilterChips";
import Skeleton from "@/components/ui/Skeleton";
import { useHistory, useMySongs } from "@/hooks/use-library";
import { usePlaySong } from "@/hooks/use-play-song";
import { useMyPlaylists } from "@/hooks/use-playlists";
import { toAbsoluteUrl } from "@/services/songApi";
import { useAuthStore } from "@/store/auth.store";
import { useFavoritesStore } from "@/store/favorites.store";
import { usePlayerStore } from "@/store/player.store";
import type { PlaylistSummary } from "@/types/api";
import type { Song } from "@/types/song";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Tab = "history" | "liked" | "playlists" | "mine";

export default function Library() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const play = usePlaySong();
  const currentId = usePlayerStore((s) => s.current?.id);

  const isArtist = user?.role === "ARTIST";
  const [tab, setTab] = useState<Tab>("history");

  const history = useHistory();
  const mine = useMySongs();
  const playlists = useMyPlaylists();

  const favorites = useFavoritesStore((s) => s.songs);
  const favLoaded = useFavoritesStore((s) => s.loaded);
  const loadFavorites = useFavoritesStore((s) => s.load);

  const showingLiked = tab === "liked";
  const showingPlaylists = tab === "playlists";
  // Query đang dùng cho tab hiện tại (tab "Đã thích" lấy từ store, không qua query)
  const active = showingPlaylists ? playlists : isArtist && tab === "mine" ? mine : history;

  const songs: Song[] = showingLiked
    ? favorites
    : showingPlaylists
      ? []
      : ((active.data as Song[] | undefined) ?? []);
  const playlistItems: PlaylistSummary[] = playlists.data ?? [];
  const loading = showingLiked ? !favLoaded : active.isLoading;
  const refreshing = showingLiked ? false : active.isRefetching;

  const filters = [
    { key: "history", label: "Nghe gần đây" },
    { key: "liked", label: "Đã thích" },
    { key: "playlists", label: "Playlist" },
    ...(isArtist ? [{ key: "mine", label: "Bài hát của tôi" }] : []),
  ];

  function onRefresh() {
    if (showingLiked) loadFavorites();
    else active.refetch();
  }

  if (!user) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
        <View className="p-4">
          <Text className="text-3xl font-bold text-white">Thư viện</Text>
        </View>
        <EmptyState
          icon="library-outline"
          title="Đăng nhập để xem thư viện"
          description="Lịch sử nghe nhạc, playlist và bài hát của bạn sẽ hiện ở đây."
        />
        <View className="gap-3 px-6">
          <Button title="Đăng nhập" onPress={() => router.push("/login")} />
          <Button title="Đăng ký" variant="outline" onPress={() => router.push("/register")} />
        </View>
      </SafeAreaView>
    );
  }

  const name = user.fullName || user.username || user.email || "?";

  let emptyView;
  if (loading) {
    emptyView = undefined;
  } else if (showingLiked) {
    emptyView = (
      <EmptyState
        icon="heart-outline"
        title="Chưa có bài hát yêu thích"
        description="Bấm biểu tượng ♥ ở bài hát để lưu vào đây."
      />
    );
  } else if (active.isError) {
    emptyView = (
      <EmptyState
        icon="alert-circle-outline"
        title={showingPlaylists ? "Không tải được playlist" : "Không tải được dữ liệu"}
        description={(active.error as Error)?.message}
        actionLabel="Thử lại"
        onActionPress={() => { active.refetch(); }}
      />
    );
  } else if (showingPlaylists) {
    emptyView = (
      <EmptyState
        icon="musical-notes-outline"
        title="Chưa có playlist nào"
        description="Tạo playlist để gom các bài hát bạn thích."
      />
    );
  } else {
    const isMine = isArtist && tab === "mine";
    emptyView = (
      <EmptyState
        title={isMine ? "Bạn chưa đăng bài hát nào" : "Chưa có lịch sử nghe"}
        description={
          isMine
            ? "Bài hát bạn đăng sẽ hiện ở đây."
            : "Những bài bạn nghe gần đây sẽ hiện ở đây."
        }
      />
    );
  }

  const data: (Song | PlaylistSummary)[] = loading
    ? []
    : showingPlaylists && !active.isError
      ? playlistItems
      : songs;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
      <FlatList<Song | PlaylistSummary>
        data={data}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
        }
        ListHeaderComponent={
          <View className="mb-4 gap-4">
            <Text className="text-3xl font-bold text-white">Thư viện</Text>

            <Pressable
              onPress={() => router.push("/account")}
              className="flex-row items-center gap-3 rounded-xl bg-neutral-800 p-3 active:opacity-80"
            >
              <Avatar uri={toAbsoluteUrl(user.avatarUrl)} name={name} size={52} />
              <View className="flex-1">
                <Text className="font-semibold text-white" numberOfLines={1}>{name}</Text>
                <Text className="text-xs text-neutral-400">Xem và chỉnh sửa hồ sơ</Text>
              </View>
              <Text className="text-neutral-500">›</Text>
            </Pressable>

            <FilterChips options={filters} value={tab} onChange={(k) => setTab(k as Tab)} />

            {showingPlaylists && !loading && !active.isError && (
              <CreatePlaylistRow onPress={() => router.push("/playlist/create")} />
            )}

            {loading && (
              <View className="gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} className="flex-row items-center gap-3">
                    <Skeleton width={48} height={48} />
                    <View className="flex-1 gap-2">
                      <Skeleton width="60%" />
                      <Skeleton width="40%" height={12} />
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={emptyView}
        renderItem={({ item }) =>
          showingPlaylists ? (
            <PlaylistRow
              playlist={item as PlaylistSummary}
              onPress={() => router.push(`/playlist/${item.id}`)}
            />
          ) : (
            <SongItem
              song={item as Song}
              isPlaying={item.id === currentId}
              onPress={(s) => play(songs, s)}
            />
          )
        }
      />
    </SafeAreaView>
  );
}
