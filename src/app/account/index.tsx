import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import MenuItem from "@/components/ui/MenuItem";
import { toAbsoluteUrl } from "@/services/songApi";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Account() {
  const router = useRouter();
  const insets = useSafeAreaInsets(); // chừa chỗ cho thanh điều hướng Android (3 nút / thanh vuốt)
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  useEffect(() => {
    if (user) refreshProfile().catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) {
    return (
      <EmptyState
        title="Bạn chưa đăng nhập"
        actionLabel="Đăng nhập"
        onActionPress={() => router.replace("/login")}
      />
    );
  }

  const isArtist = user.role === "ARTIST";
  const name = user.fullName || user.username || user.email || "?";

  async function onLogout() {
    await logout();
    router.replace("/");
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: insets.bottom + 40 }}>
      <View className="items-center gap-2 py-4">
        <Avatar uri={toAbsoluteUrl(user.avatarUrl)} name={name} size={96} />
        <Text className="text-xl font-bold text-white">{name}</Text>
        {!!user.email && <Text className="text-neutral-400">{user.email}</Text>}
        <Text className="rounded-full bg-neutral-800 px-3 py-1 text-xs text-neutral-300">
          {user.role ?? "USER"}
        </Text>
      </View>

      <MenuItem
        icon="person-outline"
        title="Sửa hồ sơ"
        subtitle="Ảnh đại diện, họ tên"
        onPress={() => router.push("/account/edit-profile")}
      />
      <MenuItem
        icon="lock-closed-outline"
        title="Đổi mật khẩu"
        onPress={() => router.push("/account/change-password")}
      />
      <MenuItem
        icon="mail-outline"
        title="Đổi email"
        onPress={() => router.push("/account/change-email")}
      />
      <MenuItem
        icon="mic-outline"
        title={isArtist ? "Hồ sơ nghệ sĩ" : "Đăng ký làm nghệ sĩ"}
        subtitle={isArtist ? user.artistName ?? undefined : "Gửi yêu cầu để admin duyệt"}
        onPress={() => router.push("/account/artist-profile")}
      />
      <MenuItem
        icon="pause-circle-outline"
        title="Vô hiệu hóa tài khoản"
        subtitle="Cần admin mở lại"
        onPress={() => router.push({ pathname: "/account/danger", params: { mode: "disable" } })}
      />
      <MenuItem
        icon="trash-outline"
        title="Xóa tài khoản"
        danger
        onPress={() => router.push({ pathname: "/account/danger", params: { mode: "delete" } })}
      />

      <View className="mt-4">
        <Button title="Đăng xuất" variant="outline" onPress={onLogout} />
      </View>
    </ScrollView>
  );
}