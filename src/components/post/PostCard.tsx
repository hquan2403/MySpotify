import Avatar from "@/components/ui/Avatar";
import { removePostFromCache, replacePostInCache } from "@/hooks/use-posts";
import { deletePostApi, likePostApi, unlikePostApi, updatePostApi } from "@/services/postApi";
import { useAuthStore } from "@/store/auth.store";
import type { Post } from "@/types/post";
import { isEdited, POST_LIMITS, postError, timeAgo } from "@/utils/post";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator, Alert, Image, Platform, Pressable, Text, TextInput, useWindowDimensions, View,
} from "react-native";

function confirm(message: string, onOk: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(message)) onOk();
    return;
  }
  Alert.alert("Xác nhận", message, [
    { text: "Hủy", style: "cancel" },
    { text: "Xóa", style: "destructive", onPress: onOk },
  ]);
}

export default function PostCard({ post }: { post: Post }) {
  const router = useRouter();
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const { width } = useWindowDimensions();

  const [liking, setLiking] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Chỉ chủ bài (nghệ sĩ) thấy Sửa / Xóa
  const isMine = user?.role === "ARTIST" && user.id === post.artistId;

  const changed = (p: Post) => replacePostInCache(qc, p);
  const removed = () => removePostFromCache(qc, post.id);

  // Nút tim: đổi giao diện ngay, gọi server sau, lỗi thì trả lại như cũ (server không trả số mới)
  async function toggleLike() {
    if (liking) return;
    const before = post;
    changed({ ...post, likedByMe: !post.likedByMe, likeCount: post.likeCount + (post.likedByMe ? -1 : 1) });
    setLiking(true);
    try {
      if (before.likedByMe) await unlikePostApi(post.id);
      else await likePostApi(post.id);
    } catch (e: any) {
      if (e?.message === "Post does not exist") removed();
      else {
        changed(before);
        setError(postError(e?.message));
      }
    } finally {
      setLiking(false);
    }
  }

  async function saveEdit() {
    if (!draft.trim()) return setError("Vui lòng nhập nội dung bài đăng.");
    setSaving(true);
    setError("");
    try {
      changed(await updatePostApi(post.id, draft));
      setEditing(false);
    } catch (e: any) {
      if (e?.message === "Post does not exist") removed();
      else setError(postError(e?.message));
    } finally {
      setSaving(false);
    }
  }

  function remove() {
    confirm("Xóa bài đăng này? Không thể hoàn tác.", async () => {
      try {
        await deletePostApi(post.id);
        removed();
      } catch (e: any) {
        if (e?.message === "Post does not exist") removed(); // đã bị xóa từ trước
        else setError(postError(e?.message));
      }
    });
  }

  // Lưới ảnh: 1 ảnh rộng hết thẻ, 2–4 ảnh chia 2 cột
  const inner = Math.min(width, 640) - 32 - 34; // trừ padding màn hình (2×16), padding thẻ (2×16) và viền (2×1)
  const n = post.imageUrls.length;
  const cell = n === 1 ? inner : (inner - 6) / 2;

  return (
    <View
      className={`mb-5 gap-3 rounded-2xl border bg-[#1c1c1c] p-4 ${isMine ? "border-green-700" : "border-neutral-700"}`}
    >
      <View className="flex-row items-center gap-3 border-b border-neutral-800 pb-3">
        <Pressable
          onPress={() => router.push({ pathname: "/artist/[id]", params: { id: String(post.artistId) } })}
          className="flex-1 flex-row items-center gap-3 active:opacity-70"
        >
          <Avatar uri={post.artistAvatarUrl} name={post.artistName} size={40} />
          <View className="flex-1">
            <Text className="font-semibold text-white" numberOfLines={1}>
              {post.artistName}{isMine ? " (bạn)" : ""}
            </Text>
            <Text className="text-xs text-neutral-400">
              {timeAgo(post.createdAt)}{isEdited(post) ? " · đã chỉnh sửa" : ""}
            </Text>
          </View>
        </Pressable>
        {isMine && !editing && (
          <View className="flex-row gap-4">
            <Pressable hitSlop={8} onPress={() => { setDraft(post.content); setEditing(true); setError(""); }}>
              <Ionicons name="create-outline" size={20} color="#d4d4d4" />
            </Pressable>
            <Pressable hitSlop={8} onPress={remove}>
              <Ionicons name="trash-outline" size={20} color="#f87171" />
            </Pressable>
          </View>
        )}
      </View>

      {editing ? (
        <View className="gap-2">
          <TextInput
            value={draft} onChangeText={setDraft} multiline maxLength={POST_LIMITS.contentMax} autoFocus
            style={{ minHeight: 90, textAlignVertical: "top" }}
            className="rounded-md bg-neutral-800 p-3 text-white"
          />
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-neutral-500">{draft.length}/{POST_LIMITS.contentMax} · chỉ sửa được nội dung</Text>
            <View className="flex-row gap-4">
              <Pressable onPress={() => { setEditing(false); setError(""); }} disabled={saving}>
                <Text className="text-neutral-300">Hủy</Text>
              </Pressable>
              <Pressable onPress={saveEdit} disabled={saving || !draft.trim()}>
                {saving ? <ActivityIndicator size="small" color="#22c55e" />
                  : <Text className={`font-bold ${draft.trim() ? "text-green-500" : "text-neutral-600"}`}>Lưu</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      ) : (
        <Text className="text-base leading-6 text-neutral-100">{post.content}</Text>
      )}

      {n > 0 && (
        <View className="flex-row flex-wrap" style={{ gap: 6 }}>
          {post.imageUrls.map((url) => (
            <Image
              key={url} source={{ uri: url }} resizeMode="cover"
              style={{ width: cell, height: n === 1 ? cell * 0.75 : cell, borderRadius: 8, backgroundColor: "#262626" }}
            />
          ))}
        </View>
      )}

      {/* Đường kẻ ngăn nội dung với hàng nút */}
      <View className="border-t border-neutral-800 pt-3">
        <Pressable onPress={toggleLike} disabled={liking} hitSlop={8} className="flex-row items-center gap-2 self-start">
          <Ionicons name={post.likedByMe ? "heart" : "heart-outline"} size={22} color={post.likedByMe ? "#22c55e" : "#d4d4d4"} />
          <Text className="text-neutral-300">
            {post.likeCount} lượt thích
          </Text>
        </Pressable>
      </View>

      {!!error && <Text className="text-sm text-red-400">{error}</Text>}
    </View>
  );
}
