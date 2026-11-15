import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import Button from "./Button";

type Props = {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

export default function EmptyState({ icon = "musical-notes-outline", title, description, actionLabel, onActionPress }: Props) {
  return (
    <View className="items-center gap-3 px-6 py-12">
      <Ionicons name={icon} size={48} color="#6b7280" />
      <Text className="text-center text-lg font-bold text-white">{title}</Text>
      {description && <Text className="text-center text-neutral-400">{description}</Text>}
      {actionLabel && <Button title={actionLabel} onPress={onActionPress} />}
    </View>
  );
}