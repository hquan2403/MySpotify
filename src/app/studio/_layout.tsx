import MiniPlayerBar from "@/components/player/MiniPlayerBar";
import { useAuthStore } from "@/store/auth.store";
import { Redirect, Stack } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function StudioLayout() {
  const insets = useSafeAreaInsets();
  const isArtist = useAuthStore((s) => s.user?.role === "ARTIST");

  // Không phải nghệ sĩ → không cho vào các trang quản lý
  if (!isArtist) return <Redirect href="/" />;

  return (
    <View style={{ flex: 1, backgroundColor: "#121212" }}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#121212" },
          headerTintColor: "#fff",
          contentStyle: { backgroundColor: "#121212" },
        }}
      >
        <Stack.Screen name="upload" options={{ title: "Đăng bài hát" }} />
        <Stack.Screen name="[id]" options={{ title: "Chỉnh sửa bài hát" }} />
      </Stack>

      <View pointerEvents="box-none"
        style={{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + 8 }}>
        <MiniPlayerBar />
      </View>
    </View>
  );
}
