import type { Message, UserProfile } from "@/types/api";
import { appendFile, PickedFile, request, requestForm } from "./api";

export const logoutApi = (): Promise<Message> => request("/users/logout", { method: "POST" });

export const getMyProfileApi = (): Promise<UserProfile> => request("/users/me/profile");

export const updateMyProfileApi = (b: { fullName: string }): Promise<UserProfile> =>
  request("/users/me/profile", { method: "PUT", body: b });

export async function updateAvatarApi(file: PickedFile): Promise<UserProfile> {
  const form = new FormData();
  await appendFile(form, "file", file);
  return requestForm("/users/me/avatar", { method: "POST", body: form });
}

// Đổi mật khẩu: 2 bước
export const requestChangePasswordOtpApi = (b: { currentPassword: string }): Promise<Message> =>
  request("/users/me/change-password/request-otp", { method: "POST", body: b, logoutOn401: false });
export const changePasswordApi = (b: { otpCode: string; newPassword: string }): Promise<Message> =>
  request("/users/me/change-password", { method: "PUT", body: b });

// Đổi email: 2 bước (OTP gửi tới email MỚI)
export const requestChangeEmailOtpApi = (b: { newEmail: string }): Promise<Message> =>
  request("/users/me/email/request-otp", { method: "POST", body: b });
export const changeEmailApi = (b: { otpCode: string }): Promise<Message> =>
  request("/users/me/email", { method: "PUT", body: b });   // KHÔNG gửi newEmail

export const disableAccountApi = (b: { password: string }): Promise<Message> =>
  request("/users/me/disable", { method: "PUT", body: b, logoutOn401: false });
export const deleteAccountApi = (b: { password: string }): Promise<Message> =>
  request("/users/me/delete", { method: "PUT", body: b, logoutOn401: false });

export const applyArtistApi = (b: { artistName: string; bio?: string }): Promise<Message> =>
  request("/users/me/artist-request", { method: "POST", body: b });
export const updateArtistProfileApi = (b: { artistName: string; bio?: string }): Promise<UserProfile> =>
  request("/users/me/artist-profile", { method: "PUT", body: b });