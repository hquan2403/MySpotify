import SongSearchPicker from "@/components/playlist/SongSearchPicker";
import Button from "@/components/ui/Button";
import CoverImage from "@/components/ui/CoverImage";
import Field from "@/components/ui/Field";
import { playlistError } from "@/hooks/use-playlists";
import type { PickedFile } from "@/services/api";
import { createPlaylistApi } from "@/services/playlistApi";
import { getSongApi } from "@/services/songApi";
import { getArtistLabel, type Song } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Switch, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CreatePlaylist() {
  const router = useRouter();
  const insets = useSafeAreaInsets(); // chừa chỗ cho thanh điều hướng Android (3 nút / thanh vuốt)
  const qc = useQueryClient();
  const { songId } = useLocalSearchParams<{ songId?: string }>();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [cover, setCover] = useState<PickedFile | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Mở từ nút "Thêm vào playlist" → chọn sẵn bài đó
  useEffect(() => {
    if (songId) getSongApi(songId).then((s) => setSongs([s])).catch(() => {});
  }, [songId]);

  function togglePick(song: Song) {
    setSongs((prev) =>
      prev.some((s) => String(s.id) === String(song.id))
        ? prev.filter((s) => String(s.id) !== String(song.id))
        : prev.length >= 200 ? prev : [...prev, song]
    );
  }

  async function pickCover() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.7,
    });
    if (res.canceled) return;
    const a = res.assets[0];
    if (a.fileSize && a.fileSize > 2 * 1024 * 1024) return setError("Ảnh tối đa 2MB.");
    const type = a.mimeType === "image/png" || a.mimeType === "image/webp" ? a.mimeType : "image/jpeg";
    setCover({ uri: a.uri, name: `cover-${Date.now()}.${type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg"}`, type });
    setError("");
  }

  async function submit() {
    if (!name.trim()) return setError("Vui lòng nhập tên playlist.");
    if (songs.length === 0) return setError("Vui lòng chọn ít nhất 1 bài hát.");
    setError("");
    setLoading(true);
    try {
      const created = await createPlaylistApi({
        name: name.trim(),
        description: description.trim() || undefined,
        isPublic,
        songIds: songs.map((s) => Number(s.id)),
        cover,
      });
      qc.setQueryData(["playlist", created.id], created);
      qc.invalidateQueries({ queryKey: ["playlists"] });
      router.replace(`/playlist/${created.id}`);
    } catch (e: any) {
      setError(playlistError(e?.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: insets.bottom + 60 }}>
      <Pressable onPress={pickCover} className="items-center active:opacity-80">
        {cover ? (
          <Image source={{ uri: cover.uri }} style={{ width: 140, height: 140, borderRadius: 8 }} />
        ) : (
          <View className="h-[140px] w-[140px] items-center justify-center rounded-lg bg-neutral-800">
            <Ionicons name="image-outline" size={36} color="#9ca3af" />
          </View>
        )}
        <Text className="mt-2 text-xs text-neutral-400">
          {cover ? "Chạm để đổi ảnh bìa" : "Ảnh bìa (tùy chọn, mặc định lấy ảnh bài đầu tiên)"}
        </Text>
      </Pressable>

      <Field label="Tên playlist" value={name} onChangeText={setName} maxLength={100}
        placeholder="VD: Chill buổi tối" autoCapitalize="sentences" />

      <View className="gap-2">
        <Text className="font-semibold text-white">Mô tả</Text>
        <TextInput
          value={description} onChangeText={setDescription} multiline maxLength={300}
          placeholder="Mô tả ngắn (tùy chọn)" placeholderTextColor="#6b7280"
          style={{ minHeight: 70, textAlignVertical: "top" }}
          className="rounded-md bg-neutral-800 p-3 text-white"
        />
      </View>

      <View className="flex-row items-center justify-between rounded-md bg-neutral-800 p-3">
        <View className="flex-1 pr-3">
          <Text className="font-semibold text-white">Công khai</Text>
          <Text className="text-xs text-neutral-400">Người khác xem được playlist này</Text>
        </View>
        <Switch value={isPublic} onValueChange={setIsPublic} trackColor={{ true: "#22c55e" }} />
      </View>

      <View className="gap-2">
        <Text className="font-semibold text-white">Bài hát đã chọn ({songs.length}/200)</Text>
        {songs.length === 0 && <Text className="text-neutral-400">Chưa chọn bài nào.</Text>}
        {songs.map((s) => (
          <View key={s.id} className="flex-row items-center gap-3">
            <CoverImage uri={s.coverUrl} size={40} />
            <View className="flex-1">
              <Text className="text-white" numberOfLines={1}>{s.title}</Text>
              <Text className="text-xs text-neutral-400" numberOfLines={1}>{getArtistLabel(s)}</Text>
            </View>
            <Pressable onPress={() => togglePick(s)} hitSlop={10}>
              <Ionicons name="close-circle" size={22} color="#9ca3af" />
            </Pressable>
          </View>
        ))}
      </View>

      <SongSearchPicker selectedIds={songs.map((s) => s.id)} onPick={togglePick} />

      {!!error && <Text className="text-red-400">{error}</Text>}
      <Button title="Tạo playlist" loading={loading} onPress={submit} />
    </ScrollView>
  );
}