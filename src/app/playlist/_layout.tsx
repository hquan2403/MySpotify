import { Stack } from "expo-router";

export default function PlaylistLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#121212" },
        headerTintColor: "#fff",
        contentStyle: { backgroundColor: "#121212" },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Playlist của tôi" }} />
      <Stack.Screen name="create" options={{ title: "Tạo playlist" }} />
      <Stack.Screen name="[id]" options={{ title: "Playlist" }} />
    </Stack>
  );
}