import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { deleteAccountApi, disableAccountApi } from "@/services/userApi";
import { useAuthStore } from "@/store/auth.store";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Platform, ScrollView, Text, View } from "react-native";

export default function Danger() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isDelete = mode === "delete";
  const logout = useAuthStore((s) => s.logout);

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    setError("");
    setLoading(true);
    try {
      if (isDelete) await deleteAccountApi({ password });
      else await disableAccountApi({ password });
      await logout();
      router.dismissAll?.();
      router.replace("/");
    } catch (e: any) {
      setError(e?.message ?? "Có lỗi xảy ra.");
    } finally {
      setLoading(false);
    }
  }

  function onConfirm() {
    if (!password) return setError("Vui lòng nhập mật khẩu hiện tại.");

    const message = isDelete
      ? "Tài khoản sẽ bị xóa. Bạn chắc chắn chứ?"
      : "Tài khoản sẽ bị vô hiệu hóa. Bạn chắc chắn chứ?";

    // Alert nhiều nút không chạy trên web
    if (Platform.OS === "web") {
      if (window.confirm(message)) run();
      return;
    }
    Alert.alert("Xác nhận", message, [
      { text: "Hủy", style: "cancel" },
      { text: "Đồng ý", style: "destructive", onPress: run },
    ]);
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View className="items-center gap-2 py-4">
        <Ionicons name={isDelete ? "trash-outline" : "pause-circle-outline"} size={48} color={isDelete ? "#f87171" : "#fff"} />
        <Text className="text-xl font-bold text-white">
          {isDelete ? "Xóa tài khoản" : "Vô hiệu hóa tài khoản"}
        </Text>
        <Text className="text-center text-neutral-400">
          {isDelete
            ? "Hành động này không thể hoàn tác."
            : "Bạn sẽ bị đăng xuất và không thể dùng tài khoản cho tới khi được mở lại."}
        </Text>
      </View>

      <Field label="Mật khẩu hiện tại" value={password} onChangeText={setPassword}
        secureTextEntry placeholder="••••••••" onSubmitEditing={onConfirm} />

      {!!error && <Text className="text-red-400">{error}</Text>}

      <Button title={isDelete ? "Xóa tài khoản" : "Vô hiệu hóa"} loading={loading} onPress={onConfirm} />
      <Button title="Hủy" variant="ghost" onPress={() => router.back()} />
    </ScrollView>
  );
}