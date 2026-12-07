import type { Post } from "@/types/post";

// Giới hạn của backend (post.md, mục 7.1)
export const POST_LIMITS = {
  contentMax: 2000,
  maxImages: 4,
};

// Giờ server không có múi giờ (giờ Việt Nam) → gắn +07:00 để tính đúng trên mọi máy
function parseServerTime(value: string) {
  return new Date(value.slice(0, 19) + "+07:00");
}

// "5 phút trước", "3 giờ trước"...; quá 7 ngày thì hiện ngày tháng
export function timeAgo(value: string) {
  const seconds = Math.max(0, (Date.now() - parseServerTime(value).getTime()) / 1000);
  if (seconds < 60) return "Vừa xong";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} phút trước`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} giờ trước`;
  if (seconds < 7 * 86400) return `${Math.floor(seconds / 86400)} ngày trước`;
  const [y, m, d] = value.split("T")[0].split("-");
  return `${d}/${m}/${y}`;
}

// Bài chưa sửa thì updatedAt bằng đúng từng chữ số createdAt
export const isEdited = (post: Post) => post.updatedAt !== post.createdAt;

// Dịch message lỗi của module Post (post.md, W5.3)
export function postError(message?: string) {
  const map: Record<string, string> = {
    "Content is required": "Vui lòng nhập nội dung bài đăng.",
    "Content must not exceed 2000 characters": "Nội dung tối đa 2000 ký tự.",
    "Maximum 4 images": "Mỗi bài đăng tối đa 4 ảnh.",
    "Post does not exist": "Bài đăng không tồn tại hoặc đã bị xóa.",
    "Only active artists can manage posts": "Chỉ nghệ sĩ đang hoạt động mới đăng, sửa, xóa được bài.",
    "Image must not exceed 2MB": "Ảnh tối đa 2MB.",
    "Only JPG, PNG or WEBP images are allowed": "Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.",
    "Invalid or corrupted image file": "File ảnh không hợp lệ hoặc bị hỏng.",
    "File is too large": "File quá lớn.",
    "You do not have permission to access this resource": "Bạn không có quyền thực hiện thao tác này.",
    "Internal server error": "Hệ thống đang gặp sự cố, vui lòng thử lại sau.",
  };
  if (message?.startsWith("Too many requests")) return "Bạn thao tác quá nhanh, vui lòng thử lại sau.";
  return (message && map[message]) || message || "Có lỗi xảy ra, vui lòng thử lại.";
}
