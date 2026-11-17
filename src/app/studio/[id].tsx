import FeaturedArtistPicker from "@/components/studio/FeaturedArtistPicker";
import StatusBadge from "@/components/studio/StatusBadge";
import Button from "@/components/ui/Button";
import CoverImage from "@/components/ui/CoverImage";
import EmptyState from "@/components/ui/EmptyState";
import Field from "@/components/ui/Field";
import { useMySongs } from "@/hooks/use-library";
import { usePlaySong } from "@/hooks/use-play-song";
import {
  confirmAction, fromApiDateTime, toApiDateTime, useReplaceMySong, validateReleaseInput,
} from "@/hooks/use-studio";
import {
  deleteLyricsApi, deleteSongApi, getMyLyricsApi, hideSongApi, removeCanvasApi, saveLyricsApi,
  showSongApi, updateCanvasApi, updateSongApi, updateSongCoverApi, updateSongReleaseApi,
} from "@/services/artistApi";
import type { ArtistSummary, SongManage } from "@/types/api";
import { pickCanvas, pickCover } from "@/utils/pickers";
import { Ionicons } from "@expo/vector-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3 rounded-xl bg-neutral-900 p-4">
      <Text className="text-lg font-bold text-white">{title}</Text>
      {children}
    </View>
  );
}

export default function EditSong() {
  const router = useRouter();
  const qc = useQueryClient();
  const play = usePlaySong();
  const replaceSong = useReplaceMySong();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sid = Number(id);

  const { data: songs, isLoading, isError, error, refetch } = useMySongs();
  const song = songs?.find((s) => String(s.id) === String(id));

  // Lời bài hát (chưa có lời → API có thể trả lỗi, coi như rỗng)
  const lyricsQuery = useQuery({
    queryKey: ["my-lyrics", sid],
    queryFn: () => getMyLyricsApi(sid).catch(() => null),
    enabled: Number.isFinite(sid),
  });

  const [title, setTitle] = useState("");
  const [feats, setFeats] = useState<ArtistSummary[]>([]);
  const [lyrics, setLyrics] = useState("");
  const [releaseInput, setReleaseInput] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Nạp dữ liệu vào form khi mở bài (không ghi đè khi danh sách refetch)
  useEffect(() => {
    if (!song) return;
    setTitle(song.title);
    setFeats((song.featuredArtists ?? []).map((a) => ({ id: Number(a.id), artistName: a.artistName })));
    setReleaseInput(fromApiDateTime(song.releaseAt));
  }, [song?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setLyrics(lyricsQuery.data?.content ?? "");
  }, [lyricsQuery.data]);

  // Chạy 1 thao tác, khóa nút tương ứng và hiện thông báo
  async function run(key: string, fn: () => Promise<SongManage | unknown>, okText: string) {
    setBusy(key);
    setNotice(null);
    try {
      const result = await fn();
      if (result && typeof result === "object" && "status" in (result as any)) replaceSong(result as SongManage);
      setNotice({ ok: true, text: okText });
    } catch (e: any) {
      setNotice({ ok: false, text: e?.message ?? "Có lỗi xảy ra." });
    } finally {
      setBusy(null);
    }
  }

  async function pickThen(picker: () => Promise<any>, key: string, upload: (f: any) => Promise<any>, okText: string) {
    setNotice(null);
    try {
      const file = await picker();
      if (file) await run(key, () => upload(file), okText);
    } catch (e: any) {
      setNotice({ ok: false, text: e?.message ?? "Không chọn được file." });
    }
  }

  if (isLoading) return <ActivityIndicator color="#fff" className="mt-10" />;
  if (isError)
    return <EmptyState icon="alert-circle-outline" title="Không tải được bài hát"
      description={(error as Error)?.message} actionLabel="Thử lại" onActionPress={() => { refetch(); }} />;
  if (!song)
    return <EmptyState icon="musical-note-outline" title="Không tìm thấy bài hát"
      description="Bài hát có thể đã bị xóa." actionLabel="Quay lại" onActionPress={() => router.back()} />;

  const s = song;
  const canHideShow = s.status === "APPROVED" || s.status === "HIDDEN";
  const isPlayable = s.status === "APPROVED" && !!s.audioUrl;
  const titleChanged = title.trim() !== s.title
    || feats.map((a) => a.id).join() !== (s.featuredArtists ?? []).map((a) => Number(a.id)).join();

  function saveInfo() {
    if (!title.trim()) return setNotice({ ok: false, text: "Tên bài hát không được để trống." });
    run("info", () => updateSongApi(sid, { title: title.trim(), featuredArtistIds: feats.map((a) => Number(a.id)) }),
      "Đã lưu thông tin bài hát.");
  }

  function saveRelease() {
    const msg = validateReleaseInput(releaseInput) ?? (releaseInput.trim() ? null : "Vui lòng nhập ngày giờ.");
    if (msg) return setNotice({ ok: false, text: msg });
    run("release", () => updateSongReleaseApi(sid, toApiDateTime(releaseInput)), "Đã đặt lịch phát hành.");
  }

  function removeSong() {
    confirmAction(`Xóa bài "${s.title}"? Không thể hoàn tác.`, async () => {
      setBusy("delete");
      try {
        await deleteSongApi(sid);
        qc.invalidateQueries({ queryKey: ["my-songs"] });
        router.back();
      } catch (e: any) {
        setNotice({ ok: false, text: e?.message ?? "Xóa thất bại." });
        setBusy(null);
      }
    });
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 160 }} keyboardShouldPersistTaps="handled">
      {/* ===== TỔNG QUAN ===== */}
      <View className="flex-row gap-4">
        <Pressable onPress={() => pickThen(pickCover, "cover", (f) => updateSongCoverApi(sid, f), "Đã đổi ảnh bìa.")}
          className="active:opacity-80">
          <CoverImage uri={s.coverUrl} size={112} />
          <View className="absolute bottom-1 right-1 h-7 w-7 items-center justify-center rounded-full bg-black/70">
            {busy === "cover" ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="camera" size={15} color="#fff" />}
          </View>
        </Pressable>
        <View className="flex-1 justify-center gap-2">
          <Text className="text-xl font-bold text-white" numberOfLines={2}>{s.title}</Text>
          <StatusBadge song={s} />
          <Text className="text-xs text-neutral-400">{(s.playCount ?? 0).toLocaleString("vi-VN")} lượt nghe</Text>
          {isPlayable && (
            <Pressable onPress={() => play([s], s)} className="flex-row items-center gap-1">
              <Ionicons name="play-circle" size={22} color="#1ed760" />
              <Text className="text-sm font-semibold text-green-500">Nghe thử</Text>
            </Pressable>
          )}
        </View>
      </View>

      {s.status === "REJECTED" && (
        <View className="rounded-lg bg-red-500/10 p-3">
          <Text className="font-semibold text-red-400">Bài hát bị từ chối</Text>
          {!!s.rejectReason && <Text className="mt-1 text-sm text-red-300">Lý do: {s.rejectReason}</Text>}
        </View>
      )}

      {!!notice && (
        <Text className={notice.ok ? "text-green-500" : "text-red-400"}>{notice.text}</Text>
      )}

      {/* ===== THÔNG TIN ===== */}
      <Section title="Thông tin">
        <Field label="Tên bài hát" value={title} onChangeText={setTitle} autoCapitalize="sentences" />
        <FeaturedArtistPicker value={feats} onChange={setFeats} />
        <Button title="Lưu thông tin" onPress={saveInfo} loading={busy === "info"} disabled={!titleChanged} />
      </Section>

      {/* ===== PHÁT HÀNH ===== */}
      <Section title="Phát hành">
        <Text className="text-sm text-neutral-400">
          {s.released
            ? "Bài hát đã được phát hành."
            : s.releaseAt
              ? `Đang hẹn phát hành lúc ${fromApiDateTime(s.releaseAt)}.`
              : s.status === "PENDING"
                ? "Bài sẽ phát hành ngay khi được duyệt."
                : "Chưa có lịch phát hành."}
        </Text>
        {!s.released && (
          <>
            <Field label="Hẹn ngày giờ" value={releaseInput} onChangeText={setReleaseInput}
              placeholder="2026-12-24 20:00" keyboardType="numbers-and-punctuation" />
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Button title="Đặt lịch" onPress={saveRelease} loading={busy === "release"} />
              </View>
              {!!s.releaseAt && (
                <View className="flex-1">
                  <Button title={s.status === "APPROVED" ? "Phát hành ngay" : "Bỏ lịch"} variant="outline"
                    loading={busy === "release-now"}
                    onPress={() => run("release-now", () => updateSongReleaseApi(sid, null),
                      s.status === "APPROVED" ? "Đã phát hành bài hát." : "Đã bỏ lịch phát hành.")} />
                </View>
              )}
            </View>
          </>
        )}
      </Section>

      {/* ===== CANVAS ===== */}
      <Section title="Canvas">
        <Text className="text-sm text-neutral-400">
          Video lặp phía sau bài hát khi phát. Yêu cầu: MP4, 7–10 giây, tối đa 50MB.
        </Text>
        <View className="flex-row items-center gap-2">
          <Ionicons name={s.canvasUrl ? "videocam" : "videocam-off-outline"} size={18}
            color={s.canvasUrl ? "#1ed760" : "#6b7280"} />
          <Text className="text-white">{s.canvasUrl ? "Đã có canvas" : "Chưa có canvas"}</Text>
        </View>
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Button title={s.canvasUrl ? "Đổi canvas" : "Tải canvas"} variant="outline" loading={busy === "canvas"}
              onPress={() => pickThen(pickCanvas, "canvas", (f) => updateCanvasApi(sid, f), "Đã cập nhật canvas.")} />
          </View>
          {!!s.canvasUrl && (
            <View className="flex-1">
              <Button title="Gỡ canvas" variant="ghost" loading={busy === "canvas-del"}
                onPress={() => run("canvas-del", () => removeCanvasApi(sid), "Đã gỡ canvas.")} />
            </View>
          )}
        </View>
      </Section>

      {/* ===== LỜI BÀI HÁT ===== */}
      <Section title="Lời bài hát">
        <Text className="text-sm text-neutral-400">
          Nhập lời thường, hoặc định dạng LRC để chạy chữ theo nhạc, ví dụ: [00:12.50] Câu hát đầu tiên
        </Text>
        {lyricsQuery.isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <TextInput
            value={lyrics}
            onChangeText={setLyrics}
            multiline
            textAlignVertical="top"
            placeholder="Nhập lời bài hát…"
            placeholderTextColor="#6b7280"
            className="min-h-[200px] rounded-md bg-neutral-800 p-3 text-white"
          />
        )}
        {lyricsQuery.data?.synced && <Text className="text-xs text-green-500">✓ Lời đang được đồng bộ theo thời gian</Text>}
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Button title="Lưu lời" loading={busy === "lyrics"} disabled={!lyrics.trim()}
              onPress={() => run("lyrics", async () => {
                const r = await saveLyricsApi(sid, lyrics);
                qc.setQueryData(["my-lyrics", sid], r);
                qc.invalidateQueries({ queryKey: ["lyrics", s.id] });
              }, "Đã lưu lời bài hát.")} />
          </View>
          {!!lyricsQuery.data && (
            <View className="flex-1">
              <Button title="Xóa lời" variant="ghost" loading={busy === "lyrics-del"}
                onPress={() => confirmAction("Xóa lời bài hát?", () => run("lyrics-del", async () => {
                  await deleteLyricsApi(sid);
                  qc.setQueryData(["my-lyrics", sid], null);
                  qc.invalidateQueries({ queryKey: ["lyrics", s.id] });
                }, "Đã xóa lời bài hát."))} />
            </View>
          )}
        </View>
      </Section>

      {/* ===== HIỂN THỊ & XÓA ===== */}
      <Section title="Quản lý">
        {canHideShow && (
          <Button
            title={s.status === "HIDDEN" ? "Hiện lại bài hát" : "Ẩn bài hát"}
            variant="outline"
            loading={busy === "visibility"}
            onPress={() => run("visibility",
              () => (s.status === "HIDDEN" ? showSongApi(sid) : hideSongApi(sid)),
              s.status === "HIDDEN" ? "Bài hát đã hiện lại." : "Đã ẩn bài hát khỏi người nghe.")}
          />
        )}
        <Pressable onPress={removeSong} disabled={busy === "delete"}
          className="h-12 flex-row items-center justify-center gap-2 rounded-full border border-red-500/60 active:bg-red-500/10">
          {busy === "delete" ? <ActivityIndicator color="#f87171" /> : (
            <>
              <Ionicons name="trash-outline" size={18} color="#f87171" />
              <Text className="font-bold text-red-400">Xóa bài hát</Text>
            </>
          )}
        </Pressable>
      </Section>
    </ScrollView>
  );
}
