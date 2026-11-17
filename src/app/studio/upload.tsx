import FeaturedArtistPicker from "@/components/studio/FeaturedArtistPicker";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { toApiDateTime, useGenres, validateReleaseInput } from "@/hooks/use-studio";
import type { PickedFile } from "@/services/api";
import { uploadSongApi } from "@/services/artistApi";
import type { ArtistSummary } from "@/types/api";
import { formatBytes, pickAudio, pickCover } from "@/utils/pickers";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";

export default function UploadSong() {
  const router = useRouter();
  const qc = useQueryClient();
  const genres = useGenres();

  const [title, setTitle] = useState("");
  const [genreId, setGenreId] = useState<number | null>(null);
  const [audio, setAudio] = useState<(PickedFile & { size?: number }) | null>(null);
  const [cover, setCover] = useState<PickedFile | null>(null);
  const [feats, setFeats] = useState<ArtistSummary[]>([]);
  const [schedule, setSchedule] = useState(false);
  const [releaseInput, setReleaseInput] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function choose(fn: () => Promise<any>, set: (v: any) => void) {
    setError("");
    try {
      const f = await fn();
      if (f) set(f);
    } catch (e: any) {
      setError(e?.message ?? "Không chọn được file.");
    }
  }

  async function submit() {
    setError("");
    if (!title.trim()) return setError("Vui lòng nhập tên bài hát.");
    if (title.trim().length > 200) return setError("Tên bài hát quá dài.");
    if (!genreId) return setError("Vui lòng chọn thể loại.");
    if (!audio) return setError("Vui lòng chọn file nhạc.");
    if (schedule) {
      if (!releaseInput.trim()) return setError("Vui lòng nhập ngày phát hành hoặc tắt hẹn giờ.");
      const msg = validateReleaseInput(releaseInput);
      if (msg) return setError(msg);
    }

    setSubmitting(true);
    try {
      await uploadSongApi({
        title: title.trim(),
        genreId,
        audio,
        cover,
        featuredArtistIds: feats.map((a) => Number(a.id)),
        releaseAt: schedule ? toApiDateTime(releaseInput) : null,
      });
      qc.invalidateQueries({ queryKey: ["my-songs"] });
      router.back();
    } catch (e: any) {
      setError(e?.message ?? "Đăng bài thất bại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: 160 }} keyboardShouldPersistTaps="handled">
      {/* Ảnh bìa */}
      <View className="items-center gap-2">
        <Pressable onPress={() => choose(pickCover, setCover)}
          className="h-44 w-44 items-center justify-center overflow-hidden rounded-lg bg-neutral-800 active:opacity-80">
          {cover ? (
            <Image source={{ uri: cover.uri }} style={{ width: "100%", height: "100%" }} />
          ) : (
            <>
              <Ionicons name="image-outline" size={40} color="#9ca3af" />
              <Text className="mt-1 text-xs text-neutral-400">Chọn ảnh bìa (tùy chọn)</Text>
            </>
          )}
        </Pressable>
        {cover && (
          <Pressable onPress={() => setCover(null)}>
            <Text className="text-sm text-neutral-400">Bỏ ảnh</Text>
          </Pressable>
        )}
      </View>

      <Field label="Tên bài hát *" value={title} onChangeText={setTitle} placeholder="Nhập tên bài hát"
        autoCapitalize="sentences" />

      {/* File nhạc */}
      <View className="gap-2">
        <Text className="font-semibold text-white">File nhạc *</Text>
        <Pressable onPress={() => choose(pickAudio, setAudio)}
          className="flex-row items-center gap-3 rounded-md border border-dashed border-neutral-600 p-4 active:bg-white/5">
          <Ionicons name={audio ? "musical-note" : "cloud-upload-outline"} size={24} color={audio ? "#1ed760" : "#9ca3af"} />
          <View className="flex-1">
            <Text className="text-white" numberOfLines={1}>{audio ? audio.name : "Chọn file nhạc (mp3, m4a, wav…)"}</Text>
            {!!audio?.size && <Text className="text-xs text-neutral-400">{formatBytes(audio.size)}</Text>}
          </View>
          {audio && <Text className="text-sm text-green-500">Đổi</Text>}
        </Pressable>
      </View>

      {/* Thể loại */}
      <View className="gap-2">
        <Text className="font-semibold text-white">Thể loại *</Text>
        {genres.isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : genres.isError ? (
          <Pressable onPress={() => genres.refetch()}>
            <Text className="text-red-400">Không tải được thể loại. Chạm để thử lại.</Text>
          </Pressable>
        ) : (
          <View className="flex-row flex-wrap gap-2">
            {(genres.data ?? []).map((g) => {
              const active = g.id === genreId;
              return (
                <Pressable key={g.id} onPress={() => setGenreId(g.id)}
                  className={`rounded-full px-4 py-2 ${active ? "bg-green-500" : "bg-neutral-800"}`}>
                  <Text className={`text-sm font-semibold ${active ? "text-black" : "text-white"}`}>{g.name}</Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <FeaturedArtistPicker value={feats} onChange={setFeats} />

      {/* Hẹn giờ phát hành */}
      <View className="gap-2">
        <Pressable onPress={() => setSchedule((v) => !v)} className="flex-row items-center gap-3">
          <Ionicons name={schedule ? "checkbox" : "square-outline"} size={22} color={schedule ? "#1ed760" : "#9ca3af"} />
          <Text className="flex-1 text-white">Hẹn giờ phát hành</Text>
        </Pressable>
        {schedule ? (
          <Field label="Ngày giờ phát hành" value={releaseInput} onChangeText={setReleaseInput}
            placeholder="2026-12-24 20:00" keyboardType="numbers-and-punctuation" />
        ) : (
          <Text className="text-xs text-neutral-500">Không hẹn giờ: bài được phát hành ngay sau khi quản trị viên duyệt.</Text>
        )}
      </View>

      <Text className="text-xs text-neutral-500">
        Canvas và lời bài hát có thể thêm sau khi đăng, trong trang chỉnh sửa bài.
      </Text>

      {!!error && <Text className="text-red-400">{error}</Text>}

      <Button title="Đăng bài hát" onPress={submit} loading={submitting} />
    </ScrollView>
  );
}
