import type { Message, Page, SongManage, SongStatus, UserProfile } from "@/types/api";
import { request } from "./api";
import { normalizePage } from "./songApi";

// Người dùng
export const getUsersApi = (): Promise<UserProfile[]> => request("/admin/users");
export const lockUserApi = (id: number): Promise<Message> => request(`/admin/users/${id}/lock`, { method: "PUT" });
export const unlockUserApi = (id: number): Promise<Message> => request(`/admin/users/${id}/unlock`, { method: "PUT" });
// Chỉ USER ↔ ADMIN; ARTIST phải qua duyệt yêu cầu
export const assignRoleApi = (id: number, role: "USER" | "ADMIN"): Promise<Message> =>
  request(`/admin/users/${id}/role`, { method: "PUT", body: { role } });

// Yêu cầu làm nghệ sĩ
export const getArtistRequestsApi = (): Promise<UserProfile[]> => request("/admin/artist-requests");
export const approveArtistRequestApi = (id: number): Promise<Message> =>
  request(`/admin/artist-requests/${id}/approve`, { method: "PUT" });
export const rejectArtistRequestApi = (id: number): Promise<Message> =>
  request(`/admin/artist-requests/${id}/reject`, { method: "PUT" });

// Bài hát
export async function getAdminSongsApi({ status, page = 0, size = 20 }: { status?: SongStatus; page?: number; size?: number } = {}) {
  const p = new URLSearchParams({ page: String(page), size: String(size) });
  if (status) p.set("status", status);   // viết HOA
  return normalizePage(await request(`/admin/songs?${p}`)) as unknown as Page<SongManage>;
}
export const approveSongApi = (id: number) => request(`/admin/songs/${id}/approve`, { method: "PUT" });
export const rejectSongApi = (id: number, reason: string) =>
  request(`/admin/songs/${id}/reject`, { method: "PUT", body: { reason } });   // bài PENDING
export const removeSongApi = (id: number, reason: string) =>
  request(`/admin/songs/${id}/remove`, { method: "PUT", body: { reason } });   // bài APPROVED/HIDDEN