import Button from "@/components/ui/Button";
import { addPostToCache } from "@/hooks/use-posts";
import type { PickedFile } from "@/services/api";
import { createPostApi } from "@/services/postApi";
import { pickPostImages, PickError } from "@/utils/pickers";
import { POST_LIMITS, postError } from "@/utils/post";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CreatePost() {
  const router = useRouter();
  const insets = useSafeAreaInsets(); // chừa chỗ cho thanh điều hướng Android (3 nút / thanh vuốt)
  const qc = useQueryClient();

  const [content, setContent] = useState("");
  const [images, setImages] = useState<PickedFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const remaining = POST_LIMITS.maxImages - images.length;

  async function addImages() {
    setError("");
    try {
      const files = await pickPostImages(remaining);
      if (files.length) setImages((prev) => [...prev, ...files].slice(0, POST_LIMITS.maxImages));
    } catch (e) {
      setError(e instanceof PickError ? e.message : "Không chọn được ảnh.");
    }
  }

  async function submit() {
    if (!content.trim()) return setError("Vui lòng nhập nội dung bài đăng.");
    setError("");
    setLoading(true);
    try {
      const post = await createPostApi(content, images);
      addPostToCache(qc, post); // hiện ngay đầu Bảng tin và Bài của tôi
      router.back();
    } catch (e: any) {
      setError(postError(e?.message)); // giữ nguyên nội dung và ảnh để sửa rồi gửi lại
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: insets.bottom + 60 }}>
      <View className="gap-2">
        <TextInput
          value={content} onChangeText={setContent} multiline maxLength={POST_LIMITS.contentMax} autoFocus
          placeholder="Chia sẻ điều gì đó với người nghe..." placeholderTextColor="#6b7280"
          style={{ minHeight: 140, textAlignVertical: "top" }}
          className="rounded-md bg-neutral-800 p-3 text-base text-white"
        />
        <Text className="self-end text-xs text-neutral-500">{content.length}/{POST_LIMITS.contentMax}</Text>
      </View>

      <View className="gap-2">
        <Text className="font-semibold text-white">Ảnh ({images.length}/{POST_LIMITS.maxImages})</Text>
        <View className="flex-row flex-wrap gap-2">
          {images.map((img, i) => (
            <View key={img.uri}>
              <Image source={{ uri: img.uri }} style={{ width: 80, height: 80, borderRadius: 8 }} />
              <Pressable
                hitSlop={8} disabled={loading}
                onPress={() => setImages((prev) => prev.filter((_, k) => k !== i))}
                className="absolute -right-2 -top-2 rounded-full bg-black"
              >
                <Ionicons name="close-circle" size={22} color="#e5e5e5" />
              </Pressable>
            </View>
          ))}
          {remaining > 0 && (
            <Pressable
              onPress={addImages} disabled={loading}
              className="h-20 w-20 items-center justify-center rounded-lg border border-dashed border-neutral-600 active:opacity-70"
            >
              <Ionicons name="image-outline" size={26} color="#9ca3af" />
            </Pressable>
          )}
        </View>
        <Text className="text-xs text-neutral-500">
          JPG, PNG, WEBP, mỗi ảnh tối đa 2MB. Ảnh không sửa được sau khi đăng.
        </Text>
      </View>

      {!!error && <Text className="text-red-400">{error}</Text>}
      <Button title="Đăng" loading={loading} disabled={!content.trim()} onPress={submit} />
    </ScrollView>
  );
}
