import type { ArtistSummary, Lyrics, Message, SongManage } from "@/types/api";
import { appendFile, PickedFile, request, requestForm } from "./api";
import { normalizeSong } from "./songApi";

const manage = (raw: any) => normalizeSong(raw) as unknown as SongManage;

export async function getMySongsApi(): Promise<SongManage[]> {
  const d = await request("/artist/songs");
  return (Array.isArray(d) ? d : d?.content ?? []).map(manage);
}

export async function searchArtistsApi(keyword: string): Promise<ArtistSummary[]> {
  const q = keyword.trim();
  if (!q) return [];
  return request(`/artist/search-artists?keyword=${encodeURIComponent(q)}`);
}

// Đăng bài (genreId BẮT BUỘC; canvas và lời thêm sau bằng API riêng)
export async function uploadSongApi(p: {
  title: string; genreId: number; audio: PickedFile; cover?: PickedFile | null;
  featuredArtistIds?: number[]; releaseAt?: string | null;   // "2026-12-24T20:00:00"
}): Promise<SongManage> {
  const form = new FormData();
  form.append("title", p.title);
  form.append("genreId", String(p.genreId));
  await appendFile(form, "audio", p.audio);
  if (p.cover) await appendFile(form, "cover", p.cover);
  (p.featuredArtistIds ?? []).forEach((id) => form.append("featuredArtistIds", String(id)));
  if (p.releaseAt) form.append("releaseAt", p.releaseAt);
  return manage(await requestForm("/artist/songs", { method: "POST", body: form }));
}

// Danh sách feat gửi lên THAY THẾ hoàn toàn danh sách cũ
export const updateSongApi = async (songId: number, b: { title: string; featuredArtistIds: number[] }) =>
  manage(await request(`/artist/songs/${songId}`, { method: "PUT", body: b }));

export async function updateSongCoverApi(songId: number, cover: PickedFile) {
  const form = new FormData();
  await appendFile(form, "cover", cover);
  return manage(await requestForm(`/artist/songs/${songId}/cover`, { method: "PUT", body: form }));
}

// Canvas: MP4, 7–10 giây, ≤ 50MB, key "canvas"
export async function updateCanvasApi(songId: number, canvas: PickedFile) {
  const form = new FormData();
  await appendFile(form, "canvas", canvas);
  return manage(await requestForm(`/artist/songs/${songId}/canvas`, { method: "PUT", body: form }));
}
export const removeCanvasApi = async (songId: number) =>
  manage(await request(`/artist/songs/${songId}/canvas`, { method: "DELETE" }));

// releaseAt = null → bỏ lịch (bài đã duyệt thì phát hành ngay)
export const updateSongReleaseApi = async (songId: number, releaseAt: string | null = null) =>
  manage(await request(`/artist/songs/${songId}/release`, { method: "PUT", body: { releaseAt } }));

export const hideSongApi = async (songId: number) => manage(await request(`/artist/songs/${songId}/hide`, { method: "PUT" }));
export const showSongApi = async (songId: number) => manage(await request(`/artist/songs/${songId}/show`, { method: "PUT" }));
export const deleteSongApi = (songId: number): Promise<Message> => request(`/artist/songs/${songId}`, { method: "DELETE" });

// Lời bài hát
export const getMyLyricsApi = (songId: number): Promise<Lyrics> => request(`/artist/songs/${songId}/lyrics`);
export const saveLyricsApi = (songId: number, content: string): Promise<Lyrics> =>
  request(`/artist/songs/${songId}/lyrics`, { method: "PUT", body: { content } });
export const deleteLyricsApi = (songId: number): Promise<Message> =>
  request(`/artist/songs/${songId}/lyrics`, { method: "DELETE" });