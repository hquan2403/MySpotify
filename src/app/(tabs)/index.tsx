import SongList from "@/components/song/SongList";
import Avatar from "@/components/ui/Avatar";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeader from "@/components/ui/SectionHeader";
import { usePlaySong } from "@/hooks/use-play-song";
import { useSongs } from "@/hooks/use-songs";
import { toAbsoluteUrl } from "@/services/songApi";
import { useAuthStore } from "@/store/auth.store";
import { usePlayerStore } from "@/store/player.store";
import { useRouter } from "expo-router";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Chào buổi sáng";
  if (h < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const play = usePlaySong();
  const currentId = usePlayerStore((s) => s.current?.id);
  const { data: songs = [], isLoading, isError, error, refetch, isRefetching } = useSongs(20);

  const name = user?.fullName || user?.username || user?.email || "?";
  const latest = songs.slice(0, 10);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          user ? (
            <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor="#fff" />
          ) : undefined
        }
      >
        <View className="gap-6 p-4 pb-32">
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl font-bold text-white">{getGreeting()}</Text>
            {user ? (
              <Pressable onPress={() => router.push("/account")} hitSlop={8}>
                <Avatar uri={toAbsoluteUrl(user.avatarUrl)} name={name} size={40} />
              </Pressable>
            ) : (
              <Pressable onPress={() => router.push("/login")}>
                <Text className="font-semibold text-green-400">Đăng nhập</Text>
              </Pressable>
            )}
          </View>

          {!user ? (
            <EmptyState
              title="Đăng nhập để xem bài hát"
              description="Bạn cần đăng nhập để nghe nhạc và xem danh sách bài hát."
              actionLabel="Đăng nhập"
              onActionPress={() => router.push("/login")}
            />
          ) : isError ? (
            <EmptyState
              icon="alert-circle-outline"
              title="Không tải được bài hát"
              description={(error as Error)?.message}
              actionLabel="Thử lại"
              onActionPress={() => { refetch(); }}
            />
          ) : (
            <>
              <View className="gap-3">
                <SectionHeader title="Mới phát hành" />
                <SongList
                  songs={latest}
                  layout="horizontal"
                  loading={isLoading}
                  onSongPress={(s) => play(latest, s)}
                />
              </View>

              <View className="gap-3">
                <SectionHeader title="Tất cả bài hát" />
                <SongList
                  songs={songs}
                  loading={isLoading}
                  currentSongId={currentId}
                  onSongPress={(s) => play(songs, s)}
                />
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}