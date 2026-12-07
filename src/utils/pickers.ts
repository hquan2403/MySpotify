import type { PickedFile } from "@/services/api";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";

const MB = 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Lỗi chọn file: message dùng để hiện cho người dùng
export class PickError extends Error {}

async function ensureLibraryPermission() {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted && perm.canAskAgain === false) {
    throw new PickError("Vui lòng cấp quyền truy cập thư viện trong Cài đặt.");
  }
}

// Ảnh bìa vuông, ≤ 2MB
export async function pickCover(): Promise<PickedFile | null> {
  await ensureLibraryPermission();
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.8,
  });
  if (res.canceled) return null;
  const a = res.assets[0];
  if (a.fileSize && a.fileSize > 2 * MB) throw new PickError("Ảnh bìa tối đa 2MB.");
  const type = a.mimeType && IMAGE_TYPES.includes(a.mimeType) ? a.mimeType : "image/jpeg";
  const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
  return { uri: a.uri, name: `cover-${Date.now()}.${ext}`, type };
}

// Ảnh bài đăng: chọn nhiều ảnh 1 lần (tối đa `remaining`), mỗi ảnh JPG/PNG/WEBP ≤ 2MB
export async function pickPostImages(remaining: number): Promise<PickedFile[]> {
  if (remaining <= 0) return [];
  await ensureLibraryPermission();
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: true,
    selectionLimit: remaining,
    quality: 0.7, // nén để thường dưới 2MB
    // iOS: đổi ảnh HEIC sang JPG (backend chỉ nhận JPG/PNG/WEBP)
    preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
  });
  if (res.canceled) return [];

  // Android cũ có thể bỏ qua selectionLimit, nên vẫn cắt lại
  return res.assets.slice(0, remaining).map((a, i) => {
    if (a.fileSize && a.fileSize > 2 * MB) throw new PickError("Mỗi ảnh tối đa 2MB.");
    const lower = a.uri.toLowerCase();
    const type = a.mimeType && IMAGE_TYPES.includes(a.mimeType) ? a.mimeType
      : /\.jpe?g$/.test(lower) ? "image/jpeg"
      : /\.png$/.test(lower) ? "image/png"
      : /\.webp$/.test(lower) ? "image/webp"
      : null;
    if (!type) throw new PickError("Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.");
    const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
    return { uri: a.uri, name: `post-${Date.now()}-${i}.${ext}`, type };
  });
}

// File nhạc (mp3, m4a, wav…)
export async function pickAudio(): Promise<(PickedFile & { size?: number }) | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: "audio/*", copyToCacheDirectory: true });
  if (res.canceled) return null;
  const a = res.assets[0];
  return { uri: a.uri, name: a.name || `audio-${Date.now()}.mp3`, type: a.mimeType || "audio/mpeg", size: a.size };
}

// Canvas: MP4, 7–10 giây, ≤ 50MB
export async function pickCanvas(): Promise<PickedFile | null> {
  await ensureLibraryPermission();
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["videos"], quality: 1 });
  if (res.canceled) return null;
  const a = res.assets[0];
  if (a.fileSize && a.fileSize > 50 * MB) throw new PickError("Canvas tối đa 50MB.");
  if (a.duration != null) {
    const sec = a.duration / 1000;
    if (sec < 7 || sec > 10.5) throw new PickError(`Canvas phải dài 7–10 giây (video này ${sec.toFixed(1)} giây).`);
  }
  if (a.mimeType && a.mimeType !== "video/mp4") throw new PickError("Canvas phải là file MP4.");
  return { uri: a.uri, name: `canvas-${Date.now()}.mp4`, type: "video/mp4" };
}

export function formatBytes(n?: number) {
  if (!n) return "";
  return n >= MB ? `${(n / MB).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}
