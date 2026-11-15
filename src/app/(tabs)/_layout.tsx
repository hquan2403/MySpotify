import MiniPlayerBar from "@/components/player/MiniPlayerBar";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";

const ACTIVE = "#ffffff";
const INACTIVE = "#b3b3b3";
const TAB_BAR_HEIGHT = 56;

export default function TabsLayout() {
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
            height: TAB_BAR_HEIGHT,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Trang chủ",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: "Tìm kiếm",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? "search" : "search-outline"} size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: "Thư viện",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? "library" : "library-outline"} size={size} color={color} />
            ),
          }}
        />
      </Tabs>

      {/* MiniPlayer nổi ngay phía trên thanh tab */}
      <View
        pointerEvents="box-none"
        style={{ position: "absolute", left: 0, right: 0, bottom: TAB_BAR_HEIGHT }}
      >
        <MiniPlayerBar />
      </View>
    </View>
  );
}