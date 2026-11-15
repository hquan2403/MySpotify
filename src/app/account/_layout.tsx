import { Stack } from "expo-router";

export default function AccountLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#121212" },
        headerTintColor: "#fff",
        contentStyle: { backgroundColor: "#121212" },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Tài khoản" }} />
      <Stack.Screen name="artist-profile" options={{ title: "Hồ sơ nghệ sĩ" }} />
      <Stack.Screen name="change-email" options={{ title: "Đổi email" }} />
      <Stack.Screen name="danger" options={{ title: "Quản lý tài khoản" }} />
      <Stack.Screen name="edit-profile" options={{ title: "Sửa hồ sơ" }} />
      <Stack.Screen name="change-password" options={{ title: "Đổi mật khẩu" }} />
    </Stack>
  );
}