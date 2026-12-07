import { getFeedApi, getMyPostsApi } from "@/services/postApi";
import { useAuthStore } from "@/store/auth.store";
import type { Page } from "@/types/api";
import type { Post } from "@/types/post";
import { InfiniteData, QueryClient, useInfiniteQuery } from "@tanstack/react-query";

// "feed": bảng tin (bài của mọi nghệ sĩ, gồm cả bài của mình) · "mine": bài của tôi (chỉ nghệ sĩ)
export type PostListKind = "feed" | "mine";

const postsKey = (kind: PostListKind, userId?: number) => ["posts", kind, userId] as const;

export function usePosts(kind: PostListKind) {
  const user = useAuthStore((s) => s.user);
  const query = useInfiniteQuery({
    queryKey: postsKey(kind, user?.id),
    queryFn: ({ pageParam }) => (kind === "feed" ? getFeedApi(pageParam, 20) : getMyPostsApi(pageParam, 20)),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.page < last.totalPages - 1 ? last.page + 1 : undefined),
    enabled: !!user && (kind === "feed" || user.role === "ARTIST"),
  });

  // Gộp các trang, bỏ bài trùng id (có bài mới chen lên đầu lúc đang cuộn)
  const seen = new Set<number>();
  const posts: Post[] = [];
  for (const page of query.data?.pages ?? []) {
    for (const p of page.content) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        posts.push(p);
      }
    }
  }
  return { ...query, posts };
}

type PostPages = InfiniteData<Page<Post>, number>;

// Sửa mọi danh sách bài đang lưu (bảng tin + bài của tôi) tại chỗ, không cần tải lại
function updateAllLists(qc: QueryClient, fn: (content: Post[]) => Post[]) {
  qc.setQueriesData<PostPages>({ queryKey: ["posts"] }, (old) =>
    old && { ...old, pages: old.pages.map((pg) => ({ ...pg, content: fn(pg.content) })) }
  );
}

export function replacePostInCache(qc: QueryClient, post: Post) {
  updateAllLists(qc, (list) => list.map((p) => (p.id === post.id ? post : p)));
}

export function removePostFromCache(qc: QueryClient, postId: number) {
  updateAllLists(qc, (list) => list.filter((p) => p.id !== postId));
}

// Bài vừa đăng: đưa lên đầu trang đầu của cả 2 danh sách
export function addPostToCache(qc: QueryClient, post: Post) {
  qc.setQueriesData<PostPages>({ queryKey: ["posts"] }, (old) => {
    if (!old || old.pages.length === 0) return old;
    const [first, ...rest] = old.pages;
    return { ...old, pages: [{ ...first, content: [post, ...first.content] }, ...rest] };
  });
}
