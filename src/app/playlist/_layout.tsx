import MiniPlayerBar from "@/components/player/MiniPlayerBar";
import { Stack } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PlaylistLayout() {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: "#121212" }}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#121212" },
          headerTintColor: "#fff",
          contentStyle: { backgroundColor: "#121212" },
        }}
      >
        <Stack.Screen name="create" options={{ title: "Tạo playlist" }} />
        {/* Trang chi tiết tự vẽ header (gradient kiểu Spotify) */}
        <Stack.Screen name="[id]" options={{ headerShown: false }} />
      </Stack>

      {/* MiniPlayer nổi ở đáy cho mọi trang playlist */}
      <View
        pointerEvents="box-none"
        style={{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + 8 }}
      >
        <MiniPlayerBar />
      </View>
    </View>
  );
}
