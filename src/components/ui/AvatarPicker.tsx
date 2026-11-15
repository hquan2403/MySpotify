import Avatar from "@/components/ui/Avatar";
import { toAbsoluteUrl } from "@/services/songApi";
import { updateAvatarApi } from "@/services/userApi";
import { useAuthStore } from "@/store/auth.store";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024;

export default function AvatarPicker({ size = 104 }: { size?: number }) {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0); // ép tải lại ảnh khi đổi

  const name = user?.username ?? user?.email ?? "?";
  const base = toAbsoluteUrl(user?.avatarUrl);
  const uri = base ? `${base}${base.includes("?") ? "&" : "?"}v=${version}` : null;

  async function pick() {
    setError("");

    // Android/iOS cần quyền thư viện ảnh
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted && perm.canAskAgain === false) {
      setError("Vui lòng cấp quyền truy cập ảnh trong Cài đặt.");
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1], // cắt vuông
      quality: 0.7,   // nén để không vượt 2MB
    });
    if (res.canceled) return;

    const a = res.assets[0];
    if (a.fileSize && a.fileSize > MAX_SIZE) {
      setError("Ảnh tối đa 2MB, vui lòng chọn ảnh nhỏ hơn.");
      return;
    }
    const type = a.mimeType && ALLOWED.includes(a.mimeType) ? a.mimeType : "image/jpeg";
    const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";

    setUploading(true);
    try {
      const profile = await updateAvatarApi({
        uri: a.uri,
        name: `avatar-${Date.now()}.${ext}`,
        type,
      });
      setUser(profile);          // mọi nơi hiện avatar đổi ngay
      setVersion((v) => v + 1);
    } catch (e: any) {
      setError(translate(e?.message));
    } finally {
      setUploading(false);
    }
  }

  return (
    <View className="items-center gap-2">
      <Pressable onPress={pick} disabled={uploading} className="active:opacity-80">
        <Avatar uri={uri} name={name} size={size} />
        <View className="absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full bg-white">
          {uploading ? (
            <ActivityIndicator size="small" color="#000" />
          ) : (
            <Ionicons name="camera" size={18} color="#000" />
          )}
        </View>
      </Pressable>
      <Text className="text-xs text-neutral-400">JPG, PNG, WEBP, tối đa 2MB</Text>
      {!!error && <Text className="text-center text-red-400">{error}</Text>}
    </View>
  );
}

function translate(message?: string) {
  const map: Record<string, string> = {
    "Image must not exceed 2MB": "Ảnh tối đa 2MB",
    "Only JPG, PNG or WEBP images are allowed": "Chỉ hỗ trợ ảnh JPG, PNG, WEBP",
    "Invalid or corrupted image file": "File ảnh không hợp lệ hoặc bị hỏng",
    "Image file is required": "Vui lòng chọn ảnh",
    "File is required": "Vui lòng chọn ảnh",
    "File is too large": "File quá lớn",
  };
  return (message && map[message]) || message || "Không đổi được ảnh đại diện.";
}