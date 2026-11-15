import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function AlbumDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View className="flex-1 items-center justify-center bg-[#121212]">
      <Text className="text-white">Album {id}</Text>
    </View>
  );
}