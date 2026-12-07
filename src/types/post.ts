// Khớp PostResponse của backend (docs post.md, mục 16.6)
export type Post = {
  id: number;
  content: string;
  imageUrls: string[];          // đã đổi sang URL tuyệt đối (postApi.normalizePost)
  artistId: number;
  artistName: string;
  artistAvatarUrl: string | null;
  likeCount: number;
  likedByMe: boolean;
  createdAt: string;            // giờ Việt Nam, "2026-11-30T09:00:00.418237"
  updatedAt: string;            // bằng createdAt nếu chưa sửa
};
