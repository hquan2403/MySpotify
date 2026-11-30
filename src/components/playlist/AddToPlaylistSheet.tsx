import CoverImage from "@/components/ui/CoverImage";
import { playlistError, useMyPlaylists } from "@/hooks/use-playlists";
import { addSongToPlaylistApi } from "@/services/playlistApi";
import { useFavoritesStore } from "@/store/favorites.store";
import { usePlaylistPickerStore } from "@/store/playlist-picker.store";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Modal, Pressable, Text, View } from "react-native";

export default function AddToPlaylistSheet() {
  const router = useRouter();
  const qc = useQueryClient();
  const song = usePlaylistPickerStore((s) => s.song);
  const close = usePlaylistPickerStore((s) => s.close);
  const { data: playlists = [], isLoading } = useMyPlaylists();

  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => setMessage(""), [song?.id]);

  async function add(playlistId: number, name: string) {
    if (!song || busyId) return;
    setBusyId(playlistId);
    setMessage("");
    try {
      const detail = await addSongToPlaylistApi(playlistId, Number(song.id));
      qc.setQueryData(["playlist", playlistId], detail);
      qc.invalidateQueries({ queryKey: ["playlists"] });
      // Thêm vào "Bài hát đã thích" → cập nhật nút ♥
      if (playlistId === useFavoritesStore.getState().playlistId) useFavoritesStore.getState().load();
      close();
    } catch (e: any) {
      setMessage(playlistError(e?.message));
    } finally {
      setBusyId(null);
    }
  }

  function createNew() {
    const id = song?.id;
    close();
    setTimeout(() => router.push({ pathname: "/playlist/create", params: { songId: String(id) } }), 200);
  }

  return (
    <Modal visible={!!song} transparent animationType="slide" onRequestClose={close}>
      <Pressable onPress={close} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
        <Pressable onPress={() => {}} className="max-h-[70%] rounded-t-2xl bg-neutral-900 p-4">
          <Text className="mb-1 text-lg font-bold text-white">Thêm vào playlist</Text>
          <Text className="mb-3 text-sm text-neutral-400" numberOfLines={1}>{song?.title}</Text>

          <Pressable onPress={createNew} className="mb-2 flex-row items-center gap-3 py-2 active:opacity-70">
            <View className="h-12 w-12 items-center justify-center rounded bg-neutral-700">
              <Ionicons name="add" size={26} color="#fff" />
            </View>
            <Text className="font-semibold text-white">Tạo playlist mới</Text>
          </Pressable>

          {!!message && <Text className="mb-2 text-red-400">{message}</Text>}

          {isLoading ? (
            <ActivityIndicator color="#fff" className="py-6" />
          ) : (
            <FlatList
              data={playlists}
              keyExtractor={(p) => String(p.id)}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => add(item.id, item.name)}
                  className="flex-row items-center gap-3 py-2 active:opacity-70"
                >
                  <CoverImage uri={item.coverUrl} size={48} />
                  <View className="flex-1">
                    <Text className="font-semibold text-white" numberOfLines={1}>{item.name}</Text>
                    <Text className="text-xs text-neutral-400">
                      {item.songCount} bài hát{item.isPublic ? "" : " • Riêng tư"}
                    </Text>
                  </View>
                  {busyId === item.id && <ActivityIndicator color="#fff" />}
                </Pressable>
              )}
            />
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}