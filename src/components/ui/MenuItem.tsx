import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  danger?: boolean;
  onPress: () => void;
};

export default function MenuItem({ icon, title, subtitle, danger, onPress }: Props) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-3 rounded-xl bg-neutral-800 p-4 active:bg-neutral-700">
      <Ionicons name={icon} size={22} color={danger ? "#f87171" : "#fff"} />
      <View className="flex-1">
        <Text className={`font-semibold ${danger ? "text-red-400" : "text-white"}`}>{title}</Text>
        {!!subtitle && <Text className="text-xs text-neutral-400">{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={18} color="#6b7280" />
    </Pressable>
  );
}