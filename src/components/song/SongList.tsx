import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { Song } from "@/types/song";
import { ScrollView, View } from "react-native";
import SongCard from "./SongCard";
import SongItem from "./SongItem";

type Props = {
  songs: Song[];
  layout?: "vertical" | "horizontal";
  loading?: boolean;
  currentSongId?: Song["id"] | null;
  onSongPress?: (song: Song) => void;
  onMorePress?: (song: Song) => void;
};

export default function SongList({ songs, layout = "vertical", loading, currentSongId, onSongPress, onMorePress }: Props) {
  if (loading) {
    return layout === "horizontal" ? (
      <View className="flex-row gap-4">
        {[0, 1, 2].map((i) => (
          <View key={i} className="gap-2">
            <Skeleton width={144} height={144} />
            <Skeleton width={100} />
          </View>
        ))}
      </View>
    ) : (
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
    );
  }

  if (songs.length === 0) return <EmptyState title="Chưa có bài hát nào" />;

  if (layout === "horizontal") {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-4">
          {songs.map((s) => (
            <SongCard key={s.id} song={s} onPress={onSongPress} />
          ))}
        </View>
      </ScrollView>
    );
  }

  return (
    <View>
      {songs.map((s) => (
        <SongItem
          key={s.id}
          song={s}
          isPlaying={s.id === currentSongId}
          onPress={onSongPress}
          onMorePress={onMorePress}
        />
      ))}
    </View>
  );
}