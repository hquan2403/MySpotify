import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { applyArtistApi, updateArtistProfileApi } from "@/services/userApi";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";

export default function ArtistProfile() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);
  const isArtist = user?.role === "ARTIST";

  const [artistName, setArtistName] = useState(user?.artistName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function onSubmit() {
    if (!artistName.trim()) {
      setError("Vui lòng nhập nghệ danh.");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const body = { artistName: artistName.trim(), bio: bio.trim() };
      if (isArtist) {
        await updateArtistProfileApi(body);
        await refreshProfile().catch(() => {});
        setInfo("Đã lưu hồ sơ.");
      } else {
        await applyArtistApi(body);
        setInfo("Đã gửi yêu cầu. Vui lòng chờ admin duyệt.");
      }
    } catch (e: any) {
      setError(e?.message ?? "Có lỗi xảy ra.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
      {!isArtist && (
        <Text className="text-neutral-400">
          Sau khi admin duyệt, tài khoản của bạn sẽ được đăng bài hát.
        </Text>
      )}

      <Field label="Nghệ danh" value={artistName} onChangeText={setArtistName} autoCapitalize="words" />

      <View className="gap-2">
        <Text className="font-semibold text-white">Giới thiệu</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          multiline
          placeholder="Vài dòng về bạn..."
          placeholderTextColor="#6b7280"
          style={{ minHeight: 110, textAlignVertical: "top" }}
          className="rounded-md bg-neutral-800 p-4 text-white"
        />
      </View>

      {!!error && <Text className="text-red-400">{error}</Text>}
      {!!info && <Text className="text-green-400">{info}</Text>}

      <Button title={isArtist ? "Lưu hồ sơ" : "Gửi yêu cầu"} loading={loading} onPress={onSubmit} />
      <Button title="Quay lại" variant="ghost" onPress={() => router.back()} />
    </ScrollView>
  );
}