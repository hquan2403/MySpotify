import SongSearchPicker from "@/components/playlist/SongSearchPicker";
import CoverImage from "@/components/ui/CoverImage";
import EmptyState from "@/components/ui/EmptyState";
import { useCoverColor } from "@/hooks/use-cover-color";
import { usePlaySong } from "@/hooks/use-play-song";
import { playlistError, usePlaylist } from "@/hooks/use-playlists";
import {
  addSongToPlaylistApi, deletePlaylistApi, removeSongFromPlaylistApi, updatePlaylistApi,
} from "@/services/playlistApi";
import { useFavoritesStore } from "@/store/favorites.store";
import { usePlayerStore } from "@/store/player.store";
import { getArtistLabel, type Song } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator, Alert, Animated, Platform, Pressable, Text, View, useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BG = "#121212";
const GREEN = "#1ed760";

function confirm(message: string, onOk: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(message)) onOk();
    return;
  }
  Alert.alert("Xác nhận", message, [
    { text: "Hủy", style: "cancel" },
    { text: "Đồng ý", style: "destructive", onPress: onOk },
  ]);
}

// Tổng thời lượng kiểu Spotify: "1 giờ 5 phút" / "12 phút 30 giây"
function totalDuration(songs: Song[]) {
  const total = songs.reduce((sum, s) => sum + (s.durationSeconds ?? 0), 0);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = Math.floor(total % 60);
  if (h > 0) return `${h} giờ ${m} phút`;
  if (m > 0) return `${m} phút ${sec} giây`;
  return total > 0 ? `${sec} giây` : "";
}

export default function PlaylistDetail() {
  const router = useRouter();
  const qc = useQueryClient();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const play = usePlaySong();

  const currentId = usePlayerStore((s) => s.current?.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const playQueue = usePlayerStore((s) => s.playQueue);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const { id } = useLocalSearchParams<{ id: string }>();
  const pid = Number(id);
  const { data: pl, isLoading, isError, error, refetch } = usePlaylist(pid);
  const color = useCoverColor(pl?.coverUrl, pl?.id);

  const [adding, setAdding] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [message, setMessage] = useState("");
  const scrollY = useRef(new Animated.Value(0)).current;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/library"));

  function sync(detail: any) {
    qc.setQueryData(["playlist", pid], detail);
    qc.invalidateQueries({ queryKey: ["playlists"] });
    // Đang sửa "Bài hát đã thích" → cập nhật nút ♥
    if (pid === useFavoritesStore.getState().playlistId) useFavoritesStore.getState().load();
  }

  async function run(fn: () => Promise<any>) {
    setMessage("");
    try {
      sync(await fn());
    } catch (e: any) {
      setMessage(playlistError(e?.message));
    }
  }

  const backButton = (
    <Pressable onPress={goBack} hitSlop={12}
      className="h-9 w-9 items-center justify-center rounded-full bg-black/40">
      <Ionicons name="chevron-back" size={22} color="#fff" />
    </Pressable>
  );

  if (isLoading || isError || !pl) {
    return (
      <View style={{ flex: 1, backgroundColor: BG, paddingTop: insets.top + 8 }}>
        <View className="px-4">{backButton}</View>
        {isLoading ? (
          <ActivityIndicator color="#fff" className="mt-10" />
        ) : (
          <EmptyState icon="alert-circle-outline" title="Không mở được playlist"
            description={playlistError((error as Error)?.message)}
            actionLabel="Thử lại" onActionPress={() => { refetch(); }} />
        )}
      </View>
    );
  }

  const songs = pl.songs.map((i) => i.song);
  const playingThis = songs.some((s) => s.id === currentId);
  const coverSize = Math.min(width * 0.62, 260);
  const headerHeight = insets.top + 52;
  const duration = totalDuration(songs);

  // Nút Play lớn: đang phát playlist này thì tạm dừng/tiếp tục, không thì phát từ đầu (hoặc ngẫu nhiên)
  function onPlayPress() {
    if (songs.length === 0) return;
    if (playingThis) return togglePlay();
    const start = shuffle ? Math.floor(Math.random() * songs.length) : 0;
    playQueue(songs, start);
  }

  function removePlaylist() {
    confirm(`Xóa playlist "${pl!.name}"? Không thể hoàn tác.`, async () => {
      try {
        await deletePlaylistApi(pid);
        qc.removeQueries({ queryKey: ["playlist", pid] });
        qc.invalidateQueries({ queryKey: ["playlists"] });
        if (pid === useFavoritesStore.getState().playlistId) useFavoritesStore.getState().load();
        goBack();
      } catch (e: any) {
        setMessage(playlistError(e?.message));
      }
    });
  }

  // Thanh tiêu đề trên cùng hiện dần khi cuộn qua ảnh bìa
  const fadeStart = coverSize * 0.6;
  const barOpacity = scrollY.interpolate({
    inputRange: [fadeStart, fadeStart + 80], outputRange: [0, 1], extrapolate: "clamp",
  });

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <Animated.ScrollView
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        contentContainerStyle={{ paddingBottom: insets.bottom + 140 }}
      >
        {/* ===== HEADER GRADIENT ===== */}
        <LinearGradient
          colors={[color, BG]}
          locations={[0, 1]}
          style={{ paddingTop: headerHeight, paddingHorizontal: 16, paddingBottom: 12 }}
        >
          <View className="items-center">
            <View style={{
              shadowColor: "#000", shadowOpacity: 0.5, shadowRadius: 16,
              shadowOffset: { width: 0, height: 8 }, elevation: 12,
            }}>
              <CoverImage uri={pl.coverUrl} size={coverSize} />
            </View>
          </View>

          <Text className="mt-5 text-2xl font-bold text-white" numberOfLines={2}>{pl.name}</Text>
          {!!pl.description && (
            <Text className="mt-1 text-sm text-white/70" numberOfLines={3}>{pl.description}</Text>
          )}

          <View className="mt-2 flex-row items-center gap-2">
            <View className="h-6 w-6 items-center justify-center rounded-full bg-neutral-700">
              <Text className="text-xs font-bold text-white">{pl.ownerName?.[0]?.toUpperCase() ?? "?"}</Text>
            </View>
            <Text className="font-semibold text-white">{pl.ownerName}</Text>
          </View>

          <View className="mt-1 flex-row items-center gap-1">
            <Ionicons name={pl.isPublic ? "globe-outline" : "lock-closed"} size={12} color="#b3b3b3" />
            <Text className="text-xs text-neutral-400">
              {pl.isPublic ? "Công khai" : "Riêng tư"} • {pl.songCount} bài hát{duration ? `, ${duration}` : ""}
            </Text>
          </View>

          {/* ===== HÀNG NÚT ===== */}
          <View className="mt-3 flex-row items-center">
            <View className="flex-1 flex-row items-center gap-5">
              {pl.isOwner && (
                <Pressable onPress={() => setAdding((v) => !v)} hitSlop={8}>
                  <Ionicons name={adding ? "checkmark-circle" : "add-circle-outline"} size={28}
                    color={adding ? GREEN : "#b3b3b3"} />
                </Pressable>
              )}
              {pl.isOwner && (
                <Pressable onPress={() => setShowMenu((v) => !v)} hitSlop={8}>
                  <Ionicons name="ellipsis-horizontal" size={24} color="#b3b3b3" />
                </Pressable>
              )}
            </View>

            <Pressable onPress={toggleShuffle} hitSlop={8} className="mr-5 items-center">
              <Ionicons name="shuffle" size={28} color={shuffle ? GREEN : "#b3b3b3"} />
              {shuffle && <View className="mt-0.5 h-1 w-1 rounded-full" style={{ backgroundColor: GREEN }} />}
            </Pressable>

            <Pressable
              onPress={onPlayPress}
              disabled={songs.length === 0}
              className="h-14 w-14 items-center justify-center rounded-full active:scale-95"
              style={{ backgroundColor: GREEN, opacity: songs.length === 0 ? 0.4 : 1 }}
            >
              <Ionicons name={playingThis && isPlaying ? "pause" : "play"} size={28} color="#000"
                style={{ marginLeft: playingThis && isPlaying ? 0 : 3 }} />
            </Pressable>
          </View>
        </LinearGradient>

        <View className="gap-1 px-4">
          {/* Menu tùy chọn của chủ playlist */}
          {pl.isOwner && showMenu && (
            <View className="mb-2 overflow-hidden rounded-lg bg-neutral-800">
              <Pressable
                className="flex-row items-center gap-3 p-4 active:bg-neutral-700"
                onPress={() => {
                  setShowMenu(false);
                  run(() => updatePlaylistApi(pid, {
                    name: pl.name, description: pl.description, isPublic: !pl.isPublic,
                  }));
                }}
              >
                <Ionicons name={pl.isPublic ? "lock-closed-outline" : "globe-outline"} size={20} color="#fff" />
                <Text className="text-white">{pl.isPublic ? "Chuyển sang riêng tư" : "Chuyển sang công khai"}</Text>
              </Pressable>
              <Pressable
                className="flex-row items-center gap-3 p-4 active:bg-neutral-700"
                onPress={() => { setShowMenu(false); removePlaylist(); }}
              >
                <Ionicons name="trash-outline" size={20} color="#f87171" />
                <Text className="text-red-400">Xóa playlist</Text>
              </Pressable>
            </View>
          )}

          {pl.isOwner && adding && (
            <View className="mb-3">
              <SongSearchPicker
                selectedIds={songs.map((s) => s.id)}
                onPick={(song) => {
                  if (songs.some((s) => String(s.id) === String(song.id))) return;
                  run(() => addSongToPlaylistApi(pid, Number(song.id)));
                }}
              />
            </View>
          )}

          {!!message && <Text className="mb-2 text-red-400">{message}</Text>}

          {songs.length === 0 && (
            <EmptyState icon="musical-notes-outline" title="Playlist chưa có bài hát nào"
              description={pl.isOwner ? "Bấm dấu + ở trên để thêm bài." : undefined} />
          )}

          {/* ===== DANH SÁCH BÀI ===== */}
          {songs.map((song) => {
            const active = song.id === currentId;
            return (
              <Pressable key={song.id} onPress={() => play(songs, song)}
                className="flex-row items-center gap-3 rounded-md py-2 active:bg-white/10">
                <CoverImage uri={song.coverUrl} size={48} />
                <View className="flex-1">
                  <Text className="font-medium" style={{ color: active ? GREEN : "#fff" }} numberOfLines={1}>
                    {song.title}
                  </Text>
                  <Text className="text-sm text-neutral-400" numberOfLines={1}>{getArtistLabel(song)}</Text>
                </View>
                {active && isPlaying && <Ionicons name="volume-medium" size={18} color={GREEN} />}
                {pl.isOwner && (
                  <Pressable hitSlop={10} className="pl-2"
                    onPress={() => run(() => removeSongFromPlaylistApi(pid, Number(song.id)))}>
                    <Ionicons name="remove-circle-outline" size={22} color="#b3b3b3" />
                  </Pressable>
                )}
              </Pressable>
            );
          })}
        </View>
      </Animated.ScrollView>

      {/* ===== THANH TIÊU ĐỀ CỐ ĐỊNH ===== */}
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: headerHeight }} pointerEvents="box-none">
        <Animated.View
          pointerEvents="none"
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: barOpacity }}
        >
          <LinearGradient colors={[color, color]} style={{ flex: 1 }}>
            <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.25)" }} />
          </LinearGradient>
        </Animated.View>
        <View className="flex-row items-center gap-3 px-4" style={{ paddingTop: insets.top + 8 }} pointerEvents="box-none">
          {backButton}
          <Animated.Text
            style={{ opacity: barOpacity, flex: 1, fontSize: 16, fontWeight: "700", color: "#fff" }}
            numberOfLines={1}
          >
            {pl.name}
          </Animated.Text>
        </View>
      </View>
    </View>
  );
}
