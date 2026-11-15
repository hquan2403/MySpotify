import MiniPlayer from "@/components/player/MiniPlayer";
import { usePlayerStore } from "@/store/player.store";
import { useRouter } from "expo-router";

export default function MiniPlayerBar() {
  const router = useRouter();
  const current = usePlayerStore((s) => s.current);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  return (
    <MiniPlayer
      song={current}
      isPlaying={isPlaying}
      position={position}
      duration={duration}
      onPlayPause={togglePlay}
      onPress={() => router.push("/player")}
    />
  );
}