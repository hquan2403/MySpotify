import { useAuthStore } from "@/store/auth.store";
import { Redirect, Stack } from "expo-router";

export default function PostLayout() {
  const isArtist = useAuthStore((s) => s.user?.role === "ARTIST");

  // Chỉ nghệ sĩ mới đăng bài
  if (!isArtist) return <Redirect href="/" />;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#121212" },
        headerTintColor: "#fff",
        contentStyle: { backgroundColor: "#121212" },
      }}
    >
      <Stack.Screen name="create" options={{ title: "Đăng bài" }} />
    </Stack>
  );
}
