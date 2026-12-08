import MiniPlayerBar from "@/components/player/MiniPlayerBar";
import { useAuthStore } from "@/store/auth.store";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACTIVE = "#ffffff";
const INACTIVE = "#b3b3b3";
const TAB_BAR_HEIGHT = 56;

export default function TabsLayout() {
  const isArtist = useAuthStore((s) => s.user?.role === "ARTIST");

  // Android 15+ (edge-to-edge): app vẽ tràn xuống dưới thanh điều hướng của hệ thống
  // (3 nút trở về / màn hình chính / đa nhiệm, hoặc thanh vuốt). insets.bottom là chiều cao
  // thanh đó: cộng vào để thanh tab nằm TRÊN các nút hệ thống thay vì bị chúng đè lên.
  const insets = useSafeAreaInsets();
  const tabBarHeight = TAB_BAR_HEIGHT + insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: "#121212" }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: ACTIVE,
          tabBarInactiveTintColor: INACTIVE,
          tabBarStyle: {
            backgroundColor: "#121212",
            borderTopWidth: 0,
            elevation: 0,
            height: tabBarHeight,
            paddingBottom: insets.bottom, // nền tab kéo dài xuống sau các nút hệ thống, icon nằm phía trên
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Trang chủ",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: "Tìm kiếm",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? "search" : "search-outline"} size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: "Thư viện",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? "library" : "library-outline"} size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="posts"
          options={{
            title: "Bài đăng",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? "newspaper" : "newspaper-outline"} size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="studio"
          options={{
            title: "Quản lý nhạc",
            // Chỉ nghệ sĩ mới thấy tab này
            href: isArtist ? undefined : null,
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? "musical-notes" : "musical-notes-outline"} size={size} color={color as string} />
            ),
          }}
        />
      </Tabs>

      {/* MiniPlayer nổi ngay phía trên thanh tab */}
      <View
        pointerEvents="box-none"
        style={{ position: "absolute", left: 0, right: 0, bottom: tabBarHeight }}
      >
        <MiniPlayerBar />
      </View>
    </View>
  );
}