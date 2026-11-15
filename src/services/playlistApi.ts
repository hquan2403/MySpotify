import type { Message, PlaylistDetail, PlaylistSummary } from "@/types/api";
import { appendFile, PickedFile, request, requestForm } from "./api";
import { normalizeSong, toAbsoluteUrl } from "./songApi";

const summary = (p: any): PlaylistSummary => ({ ...p, coverUrl: toAbsoluteUrl(p.coverUrl) });
const detail = (p: any): PlaylistDetail => ({
  ...p,
  coverUrl: toAbsoluteUrl(p.coverUrl),
  songs: (p.songs ?? []).map((i: any) => ({ ...i, song: normalizeSong(i.song) })),
});

// Tạo: form-data, bắt buộc ≥ 1 bài; isPublic mặc định riêng tư
export async function createPlaylistApi(p: {
  name: string; description?: string; isPublic?: boolean; songIds: number[]; cover?: PickedFile | null;
}) {
  const form = new FormData();
  form.append("name", p.name);
  if (p.description) form.append("description", p.description);
  form.append("isPublic", String(!!p.isPublic));
  p.songIds.forEach((id) => form.append("songIds", String(id)));   // lặp key, giữ thứ tự
  if (p.cover) await appendFile(form, "cover", p.cover);
  return detail(await requestForm("/playlists", { method: "POST", body: form }));
}

export async function getMyPlaylistsApi() {
  return ((await request("/playlists/me")) as any[]).map(summary);
}
export async function getPublicPlaylistsApi(userId: number) {
  return ((await request(`/playlists/users/${userId}`)) as any[]).map(summary);
}
export async function getPlaylistApi(id: number) {
  return detail(await request(`/playlists/${id}`));
}

// Sửa: luôn gửi đủ 3 trường (thiếu description = xóa mô tả)
export async function updatePlaylistApi(id: number, b: { name: string; description: string | null; isPublic: boolean }) {
  return detail(await request(`/playlists/${id}`, { method: "PUT", body: b }));
}
export async function updatePlaylistCoverApi(id: number, cover: PickedFile) {
  const form = new FormData();
  await appendFile(form, "cover", cover);
  return detail(await requestForm(`/playlists/${id}/cover`, { method: "PUT", body: form }));
}
export async function removePlaylistCoverApi(id: number) {
  return detail(await request(`/playlists/${id}/cover`, { method: "DELETE" }));
}

export async function addSongToPlaylistApi(playlistId: number, songId: number) {
  return detail(await request(`/playlists/${playlistId}/songs/${songId}`, { method: "POST" }));
}
export async function removeSongFromPlaylistApi(playlistId: number, songId: number) {
  return detail(await request(`/playlists/${playlistId}/songs/${songId}`, { method: "DELETE" }));
}
export const deletePlaylistApi = (id: number): Promise<Message> => request(`/playlists/${id}`, { method: "DELETE" });