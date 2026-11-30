import { request } from "./api";

export const registerApi = (b: { username: string; email: string; password: string }) =>
  request("/auth/register", { method: "POST", body: b, auth: false });

export const verifyOtpApi = (b: { email: string; otpCode: string }) =>
  request("/auth/verify-otp", { method: "POST", body: b, auth: false });

// Gửi lại mã OTP xác thực đăng ký (kiểm tra lại đường dẫn với backend)
export const resendOtpApi = (b: { email: string }) =>
  request("/auth/resend-otp", { method: "POST", body: b, auth: false });

export const loginApi = (b: { email: string; password: string }) =>
  request("/auth/login", { method: "POST", body: b, auth: false });
// Trả { token, userId, username, role }

export const forgotPasswordApi = (b: { email: string }) =>
  request("/auth/forgot-password", { method: "POST", body: b, auth: false });

export const resetPasswordApi = (b: { email: string; otpCode: string; newPassword: string }) =>
  request("/auth/reset-password", { method: "POST", body: b, auth: false });

export function getTokenFromResponse(data: any): string | null {
  return data?.token ?? data?.accessToken ?? null;
}