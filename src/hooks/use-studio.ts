import { getGenresApi } from "@/services/songApi";
import type { SongManage } from "@/types/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { Alert, Platform } from "react-native";

export function useGenres() {
  return useQuery({ queryKey: ["genres"], queryFn: getGenresApi, staleTime: 10 * 60 * 1000 });
}

// Cập nhật 1 bài trong danh sách "my-songs" ngay sau khi API trả về
export function useReplaceMySong() {
  const qc = useQueryClient();
  return useCallback(
    (song: SongManage) => {
      qc.setQueriesData<SongManage[]>({ queryKey: ["my-songs"] }, (old) =>
        old?.map((s) => (String(s.id) === String(song.id) ? song : s))
      );
      qc.invalidateQueries({ queryKey: ["my-songs"] });
    },
    [qc]
  );
}

// ===== Trạng thái bài hát =====
export type StatusInfo = { label: string; color: string };

export function songStatus(s: SongManage): StatusInfo {
  switch (s.status) {
    case "PENDING": return { label: "Chờ duyệt", color: "#f59e0b" };
    case "REJECTED": return { label: "Bị từ chối", color: "#f87171" };
    case "HIDDEN": return { label: "Đã ẩn", color: "#9ca3af" };
    case "DELETED": return { label: "Đã xóa", color: "#6b7280" };
    default:
      return s.released
        ? { label: "Đã phát hành", color: "#1ed760" }
        : { label: "Hẹn phát hành", color: "#60a5fa" };
  }
}

// ===== Ngày giờ phát hành =====
// Người dùng nhập "2026-12-24 20:00" → API cần "2026-12-24T20:00:00"
const INPUT_RE = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/;

export function toApiDateTime(input: string): string | null {
  const m = INPUT_RE.exec(input.trim());
  if (!m) return null;
  const iso = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:00`;
  return Number.isNaN(new Date(iso).getTime()) ? null : iso;
}

export function fromApiDateTime(value?: string | null) {
  return value ? value.slice(0, 16).replace("T", " ") : "";
}

// Kiểm tra chuỗi nhập; trả về thông báo lỗi hoặc null nếu hợp lệ (rỗng = hợp lệ)
export function validateReleaseInput(input: string): string | null {
  if (!input.trim()) return null;
  const iso = toApiDateTime(input);
  if (!iso) return "Ngày phát hành theo dạng YYYY-MM-DD HH:mm, ví dụ 2026-12-24 20:00.";
  if (new Date(iso).getTime() <= Date.now()) return "Ngày phát hành phải ở tương lai.";
  return null;
}

export function confirmAction(message: string, onOk: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(message)) onOk();
    return;
  }
  Alert.alert("Xác nhận", message, [
    { text: "Hủy", style: "cancel" },
    { text: "Đồng ý", style: "destructive", onPress: onOk },
  ]);
}
