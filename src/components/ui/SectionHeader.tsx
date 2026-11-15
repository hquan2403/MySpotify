import { Pressable, Text, View } from "react-native";

type Props = { title: string; actionLabel?: string; onActionPress?: () => void };

export default function SectionHeader({ title, actionLabel, onActionPress }: Props) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="text-xl font-bold text-white">{title}</Text>
      {actionLabel && (
        <Pressable onPress={onActionPress} hitSlop={8}>
          <Text className="text-sm font-semibold text-neutral-400">{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}