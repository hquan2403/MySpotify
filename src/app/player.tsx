import PlayerControls from "@/components/player/PlayerControls";
import ProgressBar from "@/components/player/ProgressBar";
import CoverImage from "@/components/ui/CoverImage";
import { usePlayerStore } from "@/store/player.store";
import { getArtistLabel } from "@/types/song";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PlayerScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const s = usePlayerStore();

  const cover = Math.min(width - 48, 360);

  return (
    <SafeAreaView className="flex-1 bg-[#121212]">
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

      {!s.current ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-neutral-400">Chưa có bài hát nào đang phát</Text>
        </View>
      ) : (
        <View className="flex-1 justify-between px-6 pb-8">
          <View className="items-center pt-6">
            <CoverImage uri={s.current.coverUrl} size={cover} />
          </View>

          <View className="gap-6">
            <View className="gap-1">
              <Text className="text-2xl font-bold text-white" numberOfLines={2}>
                {s.current.title}
              </Text>
              <Text className="text-base text-neutral-400" numberOfLines={1}>
                {getArtistLabel(s.current)}
              </Text>
            </View>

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
  );
}