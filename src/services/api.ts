import { API_URL } from "@/constants/config";
import { storage } from "@/utils/storage";
import { Platform } from "react-native";

export class ApiError extends Error {
  status?: number;
}

// Store đăng ký hàm này để xử lý khi token hết hạn (thay cho window.location.href)
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}

// logoutOn401: false cho các API kiểm tra mật khẩu (sai mật khẩu không có nghĩa là hết phiên)
type Options = { method?: string; body?: unknown; auth?: boolean; logoutOn401?: boolean };

async function send(path: string, init: RequestInit, auth: boolean, logoutOn401 = true) {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };

  if (auth) {
    const token = await storage.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError("Không kết nối được tới server");
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && auth && logoutOn401) {
      await storage.removeToken();
      onUnauthorized?.();
    }
    const error = new ApiError(data?.message || "Đã có lỗi xảy ra");
    error.status = res.status;
    throw error;
  }

  return data;
}

export function request(path: string, { method = "GET", body, auth = true, logoutOn401 = true }: Options = {}) {
  return send(
    path,
    {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    },
    auth,
    logoutOn401
  );
}

// Gửi file (FormData), không tự đặt Content-Type
export function requestForm(path: string, { method = "POST", body, auth = true }: { method?: string; body: FormData; auth?: boolean }) {
  return send(path, { method, body }, auth);
}

export type PickedFile = { uri: string; name: string; type: string };

// Gắn file vào FormData: web cần Blob, mobile dùng object {uri,name,type}
export async function appendFile(form: FormData, key: string, file: PickedFile) {
  if (Platform.OS === "web") {
    const blob = await (await fetch(file.uri)).blob();
    form.append(key, blob, file.name);
  } else {
    form.append(key, file as any);
  }
}