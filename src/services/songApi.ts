import { SERVER_URL } from "@/constants/config";
import type { Genre, Lyrics, Message, Page } from "@/types/api";
import type { Song } from "@/types/song";
import { request } from "./api";

export function toAbsoluteUrl(url?: string | null) {
  if (!url) return null;
  const fixed = url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, "");
  if (/^https?:\/\//i.test(fixed)) return fixed;
  return `${SERVER_URL}${fixed.startsWith("/") ? "" : "/"}${fixed}`;   // /uploads/... công khai, không có /api
}

export function normalizeSong(raw: any): Song {
  return {
    ...raw,
    audioUrl: toAbsoluteUrl(raw.audioUrl) ?? "",
    coverUrl: toAbsoluteUrl(raw.coverUrl),
    canvasUrl: toAbsoluteUrl(raw.canvasUrl), // dòng này bắt buộc
    featuredArtists: raw.featuredArtists ?? [],
  };
}

export function normalizePage(data: any): Page<Song> {
  return {
    content: (data?.content ?? []).map(normalizeSong),
    page: data?.page ?? 0,
    size: data?.size ?? 0,
    totalElements: data?.totalElements ?? 0,
    totalPages: data?.totalPages ?? 0,
  };
}

const qs = (o: Record<string, any>) => {
  const p = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    if (Array.isArray(v)) v.forEach((x) => p.append(k, String(x)));
    else p.set(k, String(v));
  });
  return p.toString();
};

// ===== Nghe nhạc =====
export async function getSongsApi({ genreId, page = 0, size = 20 }: { genreId?: number; page?: number; size?: number } = {}) {
  return normalizePage(await request(`/songs?${qs({ genreId, page, size })}`));
}
export async function searchSongsApi({ keyword = "", page = 0, size = 20 } = {}) {
  return normalizePage(await request(`/songs/search?${qs({ keyword: keyword.trim(), page, size })}`));
}
export async function getSongApi(songId: number | string) {
  return normalizeSong(await request(`/songs/${songId}`));
}
export const recordPlayApi = (songId: number | string): Promise<Message> =>
  request(`/songs/${songId}/play`, { method: "POST" });

export async function getArtistPageApi(artistId: number | string, { page = 0, size = 20 } = {}) {
  const d = await request(`/songs/artists/${artistId}?${qs({ page, size })}`);
  return {
    artistId: d.artistId as number,
    artistName: d.artistName as string,
    bio: (d.bio ?? null) as string | null,
    avatarUrl: toAbsoluteUrl(d.avatarUrl),
    songs: normalizePage(d.songs),
  };
}

export async function getListeningHistoryApi(): Promise<{ song: Song; playedAt: string }[]> {
  const d = await request("/users/me/history");
  return (d ?? []).map((h: any) => ({ ...h, song: normalizeSong(h.song) }));
}

// ===== Thể loại =====
export const getGenresApi = (): Promise<Genre[]> => request("/genres");

// ===== Lời bài hát =====
export const getLyricsApi = (songId: number | string): Promise<Lyrics> => request(`/songs/${songId}/lyrics`);

// ===== Gợi ý =====
const list = async (path: string) => ((await request(path)) as any[]).map(normalizeSong);

export const getSimilarSongsApi = (songId: number | string, { limit = 5, excludeIds = [] as number[] } = {}) =>
  list(`/songs/${songId}/recommendations?${qs({ limit, excludeIds: excludeIds.slice(-50) })}`);

export const getArtistRecommendationsApi = (songId: number | string, limit = 5) =>
  list(`/songs/${songId}/recommendations/artist?${qs({ limit })}`);

export const getGenreRecommendationsApi = (genreIds: number[], limit = 10) =>
  list(`/recommendations/genres?${qs({ genreIds, limit })}`);

