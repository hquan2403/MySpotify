import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

type Props = {
  isPlaying: boolean;
  shuffle?: boolean;
  repeat?: "off" | "all" | "one";
  onPlayPause: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
  onToggleShuffle?: () => void;
  onToggleRepeat?: () => void;
};

export default function PlayerControls({
  isPlaying, shuffle, repeat = "off",
  onPlayPause, onNext, onPrevious, onToggleShuffle, onToggleRepeat,
}: Props) {
  return (
    <View className="flex-row items-center justify-between">
      <Pressable onPress={onToggleShuffle} hitSlop={10}>
        <Ionicons name="shuffle" size={24} color={shuffle ? "#22c55e" : "#b3b3b3"} />
      </Pressable>

      <Pressable onPress={onPrevious} hitSlop={10}>
        <Ionicons name="play-skip-back" size={32} color="#fff" />
      </Pressable>

      <Pressable onPress={onPlayPause} className="h-16 w-16 items-center justify-center rounded-full bg-white active:opacity-80">
        <Ionicons name={isPlaying ? "pause" : "play"} size={32} color="#000" />
      </Pressable>

      <Pressable onPress={onNext} hitSlop={10}>
        <Ionicons name="play-skip-forward" size={32} color="#fff" />
      </Pressable>

      <Pressable onPress={onToggleRepeat} hitSlop={10}>
        <Ionicons
          name={repeat === "one" ? "repeat" : "repeat"}
          size={24}
          color={repeat === "off" ? "#b3b3b3" : "#22c55e"}
        />
      </Pressable>
    </View>
  );
}