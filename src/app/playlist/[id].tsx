import SongSearchPicker from "@/components/playlist/SongSearchPicker";
import Button from "@/components/ui/Button";
import CoverImage from "@/components/ui/CoverImage";
import EmptyState from "@/components/ui/EmptyState";
import { usePlaySong } from "@/hooks/use-play-song";
import { playlistError, usePlaylist } from "@/hooks/use-playlists";
import {
    addSongToPlaylistApi, deletePlaylistApi, removeSongFromPlaylistApi, updatePlaylistApi,
} from "@/services/playlistApi";
import { usePlayerStore } from "@/store/player.store";
import { getArtistLabel } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";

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

export default function PlaylistDetail() {
  const router = useRouter();
  const qc = useQueryClient();
  const play = usePlaySong();
  const currentId = usePlayerStore((s) => s.current?.id);
  const { id } = useLocalSearchParams<{ id: string }>();
  const pid = Number(id);

  const { data: pl, isLoading, isError, error, refetch } = usePlaylist(pid);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");

  function sync(detail: any) {
    qc.setQueryData(["playlist", pid], detail);
    qc.invalidateQueries({ queryKey: ["playlists"] });
  }

  async function run(fn: () => Promise<any>) {
    setMessage("");
    try {
      sync(await fn());
    } catch (e: any) {
      setMessage(playlistError(e?.message));
    }
  }

  if (isLoading) return <ActivityIndicator color="#fff" className="mt-10" />;
  if (isError || !pl)
    return (
      <EmptyState icon="alert-circle-outline" title="Không mở được playlist"
        description={playlistError((error as Error)?.message)}
        actionLabel="Thử lại" onActionPress={() => { refetch(); }} />
    );

  const songs = pl.songs.map((i) => i.song);

  function removePlaylist() {
    confirm(`Xóa playlist "${pl!.name}"? Không thể hoàn tác.`, async () => {
      try {
        await deletePlaylistApi(pid);
        qc.removeQueries({ queryKey: ["playlist", pid] });
        qc.invalidateQueries({ queryKey: ["playlists"] });
        router.replace("/playlist");
      } catch (e: any) {
        setMessage(playlistError(e?.message));
      }
    });
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 140 }}>
      <View className="items-center gap-2">
        <CoverImage uri={pl.coverUrl} size={160} />
        <Text className="text-2xl font-bold text-white">{pl.name}</Text>
        {!!pl.description && <Text className="text-center text-neutral-400">{pl.description}</Text>}
        <Text className="text-xs text-neutral-500">
          {pl.ownerName} • {pl.songCount} bài hát • {pl.isPublic ? "Công khai" : "Riêng tư"}
        </Text>
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1">
          <Button title="Phát" disabled={songs.length === 0} onPress={() => play(songs, songs[0])} />
        </View>
        {pl.isOwner && (
          <View className="flex-1">
            <Button title={adding ? "Xong" : "Thêm bài"} variant="outline" onPress={() => setAdding((v) => !v)} />
          </View>
        )}
      </View>

      {pl.isOwner && adding && (
        <SongSearchPicker
          selectedIds={songs.map((s) => s.id)}
          onPick={(song) => {
            if (songs.some((s) => String(s.id) === String(song.id))) return;
            run(() => addSongToPlaylistApi(pid, Number(song.id)));
          }}
        />
      )}

      {!!message && <Text className="text-red-400">{message}</Text>}

      {songs.length === 0 && <Text className="text-center text-neutral-400">Playlist chưa có bài hát nào.</Text>}

      {songs.map((song) => (
        <Pressable key={song.id} onPress={() => play(songs, song)}
          className="flex-row items-center gap-3 active:opacity-70">
          <CoverImage uri={song.coverUrl} size={48} />
          <View className="flex-1">
            <Text className={`font-semibold ${song.id === currentId ? "text-green-500" : "text-white"}`} numberOfLines={1}>
              {song.title}
            </Text>
            <Text className="text-sm text-neutral-400" numberOfLines={1}>{getArtistLabel(song)}</Text>
          </View>
          {pl.isOwner && (
            <Pressable hitSlop={10}
              onPress={() => run(() => removeSongFromPlaylistApi(pid, Number(song.id)))}>
              <Ionicons name="remove-circle-outline" size={24} color="#f87171" />
            </Pressable>
          )}
        </Pressable>
      ))}

      {pl.isOwner && (
        <View className="mt-4 gap-3">
          <Button
            title={pl.isPublic ? "Chuyển sang riêng tư" : "Chuyển sang công khai"}
            variant="outline"
            onPress={() => run(() => updatePlaylistApi(pid, {
              name: pl.name, description: pl.description, isPublic: !pl.isPublic,
            }))}
          />
          <Button title="Xóa playlist" variant="ghost" onPress={removePlaylist} />
        </View>
      )}
    </ScrollView>
  );
}