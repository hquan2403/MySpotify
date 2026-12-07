import type { Message, Page } from "@/types/api";
import type { Post } from "@/types/post";
import { appendFile, PickedFile, request, requestForm } from "./api";
import { toAbsoluteUrl } from "./songApi";

export function normalizePost(raw: any): Post {
  return {
    ...raw,
    imageUrls: (raw.imageUrls ?? []).map((u: string) => toAbsoluteUrl(u)).filter(Boolean),
    artistAvatarUrl: toAbsoluteUrl(raw.artistAvatarUrl),
  };
}

function normalizePostPage(data: any): Page<Post> {
  return {
    content: (data?.content ?? []).map(normalizePost),
    page: data?.page ?? 0,
    size: data?.size ?? 0,
    totalElements: data?.totalElements ?? 0,
    totalPages: data?.totalPages ?? 0,
  };
}

// ===== Mọi người (E5 → E8) =====

// E5: bảng tin, bài của mọi nghệ sĩ đang hoạt động, mới nhất trước
export async function getFeedApi(page = 0, size = 20): Promise<Page<Post>> {
  return normalizePostPage(await request(`/posts?page=${page}&size=${size}`));
}

// E6: bài của 1 nghệ sĩ
export async function getArtistPostsApi(artistId: number | string, page = 0, size = 20): Promise<Page<Post>> {
  return normalizePostPage(await request(`/posts/artists/${artistId}?page=${page}&size=${size}`));
}

export const likePostApi = (postId: number): Promise<Message> =>                            // E7
  request(`/posts/${postId}/like`, { method: "POST" });

export const unlikePostApi = (postId: number): Promise<Message> =>                          // E8
  request(`/posts/${postId}/like`, { method: "DELETE" });

// ===== Nghệ sĩ (E1 → E4) =====

// E1: form-data "content" + "images" lặp lại cho từng ảnh (tối đa 4)
export async function createPostApi(content: string, images: PickedFile[] = []): Promise<Post> {
  const form = new FormData();
  form.append("content", content);
  for (const img of images) await appendFile(form, "images", img);
  return normalizePost(await requestForm("/artist/posts", { method: "POST", body: form }));
}

export async function getMyPostsApi(page = 0, size = 20): Promise<Page<Post>> {             // E2
  return normalizePostPage(await request(`/artist/posts?page=${page}&size=${size}`));
}

export async function updatePostApi(postId: number, content: string): Promise<Post> {       // E3
  return normalizePost(await request(`/artist/posts/${postId}`, { method: "PUT", body: { content } }));
}

export const deletePostApi = (postId: number): Promise<Message> =>                          // E4
  request(`/artist/posts/${postId}`, { method: "DELETE" });

// ===== Quản trị viên (E9) =====
export const adminRemovePostApi = (postId: number): Promise<Message> =>
  request(`/admin/posts/${postId}`, { method: "DELETE" });
