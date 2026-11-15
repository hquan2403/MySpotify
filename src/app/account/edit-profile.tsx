import AvatarPicker from "@/components/ui/AvatarPicker";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { updateMyProfileApi } from "@/services/userApi";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";

export default function EditProfile() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const changed = fullName.trim() !== (user?.fullName ?? "");

  async function save() {
    const value = fullName.trim();
    if (!value) return setError("Vui lòng nhập họ tên.");
    if (value.length > 100) return setError("Họ tên tối đa 100 ký tự.");

    setError("");
    setInfo("");
    setSaving(true);
    try {
      const profile = await updateMyProfileApi({ fullName: value });
      setUser(profile);
      setInfo("Đã lưu thông tin.");
    } catch (e: any) {
      setError(e?.message ?? "Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View className="py-4">
        <AvatarPicker size={104} />
      </View>

      <View className="gap-1 rounded-xl bg-neutral-800 p-4">
        <Text className="text-xs text-neutral-400">Tên người dùng</Text>
        <Text className="text-white">{user?.username}</Text>
        <Text className="mt-3 text-xs text-neutral-400">Email</Text>
        <Text className="text-white">{user?.email}</Text>
      </View>

      <View>
        <Field
          label="Họ và tên"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Nhập họ tên"
          autoCapitalize="words"
          maxLength={100}
        />
        <Text className="mt-1 text-right text-xs text-neutral-500">{fullName.length}/100</Text>
      </View>

      {!!error && <Text className="text-red-400">{error}</Text>}
      {!!info && <Text className="text-green-400">{info}</Text>}

      <Button title="Lưu thay đổi" loading={saving} disabled={!changed} onPress={save} />
      <Button title="Quay lại" variant="ghost" onPress={() => router.back()} />
    </ScrollView>
  );
}