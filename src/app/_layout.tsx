import AuthPromptModal from "@/components/auth/AuthPromptModal";
import AddToPlaylistSheet from "@/components/playlist/AddToPlaylistSheet";
import "@/global.css";
import { useAuthStore } from "@/store/auth.store";
import { useFavoritesStore } from "@/store/favorites.store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setAudioModeAsync } from "expo-audio";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";


export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());
  const isReady = useAuthStore((s) => s.isReady);
  const restore = useAuthStore((s) => s.restore);
  const user = useAuthStore((s) => s.user);
  const loadFavorites = useFavoritesStore((s) => s.load);
  const resetFavorites = useFavoritesStore((s) => s.reset);

  useEffect(() => {
    if (user) loadFavorites();
    else resetFavorites(); // đăng xuất → xóa dữ liệu của người cũ
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    restore();
  }, [restore]);
  
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true }).catch(() => {});
  }, []);

  if (!isReady) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" options={{ presentation: "modal" }} />
        <Stack.Screen name="player" options={{ presentation: "modal" }} />
        <Stack.Screen name="account" />
        <Stack.Screen name="post" />
      </Stack>
      <AddToPlaylistSheet />
      <AuthPromptModal />
    </QueryClientProvider>
  );
}