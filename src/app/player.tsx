import CanvasVideo from "@/components/player/CanvasVideo";
import LyricsView from "@/components/player/LyricsView";
import PlayerControls from "@/components/player/PlayerControls";
import ProgressBar from "@/components/player/ProgressBar";
import LikeButton from "@/components/song/LikeButton";
import CoverImage from "@/components/ui/CoverImage";
import { useCoverColor } from "@/hooks/use-cover-color";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { usePlayerStore } from "@/store/player.store";
import { usePlaylistPickerStore } from "@/store/playlist-picker.store";
import { getArtistLabel } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PlayerScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const s = usePlayerStore();
  const requireAuth = useRequireAuth();
  const openPicker = usePlaylistPickerStore((st) => st.open);

  const [showLyrics, setShowLyrics] = useState(false);

  const song = s.current;
  const color = useCoverColor(song?.coverUrl, song?.id);
  const cover = Math.min(width - 48, 360);
  const hasCanvas = !!song?.canvasUrl;
  const canvasBackground = hasCanvas && !showLyrics;

  return (
    <View style={{ flex: 1, backgroundColor: "#121212" }}>
      {/* ===== NỀN ===== */}
      {canvasBackground ? (
        <>
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
            <CanvasVideo
              key={song!.id}
              uri={song!.canvasUrl as string}
              playing={s.isPlaying}
              width={width}
              height={height}
            />
          </View>
          {/* lớp phủ tối để chữ dễ đọc */}
          <LinearGradient
            colors={["rgba(0,0,0,0.35)", "rgba(0,0,0,0.15)", "rgba(0,0,0,0.85)"]}
            locations={[0, 0.4, 1]}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
          />
        </>
      ) : (
        <LinearGradient
          colors={[color, "#121212"]}
          locations={[0, 0.85]}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
      )}

      {/* ===== NỘI DUNG ===== */}
      <SafeAreaView style={{ flex: 1 }}>
        <View className="flex-row items-center justify-between px-4 py-2">
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            hitSlop={12}
          >
            <Ionicons name="chevron-down" size={30} color="#fff" />
          </Pressable>
          <Text className="font-semibold text-white">Đang phát</Text>
          <View style={{ width: 30 }} />
        </View>

        {!song ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-neutral-300">Chưa có bài hát nào đang phát</Text>
          </View>
        ) : (
          <View className="flex-1 justify-between px-6 pb-8">
            {/* Khu vực giữa: lời / ảnh bìa / (canvas đã là nền thì để trống) */}
            <View className="items-center pt-4">
              {showLyrics ? (
                <LyricsView height={cover} />
              ) : hasCanvas ? (
                <View style={{ height: cover }} />
              ) : (
                <CoverImage uri={song.coverUrl} size={cover} />
              )}
            </View>

            <View className="gap-5">
              <View className="flex-row items-center justify-between gap-3">
                <View className="flex-1 gap-1">
                  <Text className="text-2xl font-bold text-white" numberOfLines={2}>
                    {song.title}
                  </Text>
                  <Text className="text-base text-neutral-200" numberOfLines={1}>
                    {getArtistLabel(song)}
                  </Text>
                </View>

                <Pressable onPress={() => requireAuth(() => openPicker(song))} hitSlop={10}>
                  <Ionicons name="add-circle-outline" size={28} color="#fff" />
                </Pressable>
                <LikeButton song={song} size={28} />
              </View>

              <Pressable
                onPress={() => setShowLyrics((v) => !v)}
                className="flex-row items-center gap-2 self-center rounded-full bg-black/40 px-4 py-2 active:opacity-70"
              >
                <Ionicons
                  name={showLyrics ? (hasCanvas ? "videocam-outline" : "image-outline") : "text-outline"}
                  size={18}
                  color="#fff"
                />
                <Text className="font-semibold text-white">
                  {showLyrics ? (hasCanvas ? "Video" : "Ảnh bìa") : "Lời bài hát"}
                </Text>
              </Pressable>

              <ProgressBar position={s.position} duration={s.duration} onSeek={s.seek} />

              <PlayerControls
                isPlaying={s.isPlaying}
                shuffle={s.shuffle}
                repeat={s.repeat}
                onPlayPause={s.togglePlay}
                onNext={s.next}
                onPrevious={s.previous}
                onToggleShuffle={s.toggleShuffle}
                onToggleRepeat={s.toggleRepeat}
              />
            </View>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}