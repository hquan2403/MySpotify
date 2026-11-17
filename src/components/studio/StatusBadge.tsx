import { songStatus } from "@/hooks/use-studio";
import type { SongManage } from "@/types/api";
import { Text, View } from "react-native";

export default function StatusBadge({ song }: { song: SongManage }) {
  const { label, color } = songStatus(song);
  return (
    <View className="flex-row items-center gap-1.5 self-start rounded-full px-2 py-0.5"
      style={{ backgroundColor: `${color}22` }}>
      <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      <Text className="text-xs font-semibold" style={{ color }}>{label}</Text>
    </View>
  );
}
