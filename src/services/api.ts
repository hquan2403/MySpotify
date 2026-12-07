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

// Gửi FormData trên điện thoại bằng XMLHttpRequest của React Native.
// Từ Expo SDK 52+, fetch toàn cục là expo/fetch: nó KHÔNG nhận phần file dạng { uri, name, type }
// (báo "Unsupported FormDataPart implementation"), nên upload ảnh / nhạc bằng fetch luôn thất bại.
function sendFormWithXhr(url: string, method: string, headers: Record<string, string>, body: FormData) {
  return new Promise<{ status: number; text: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.timeout = 120000; // 2 phút cho file lớn trên mạng chậm
    xhr.onload = () => resolve({ status: xhr.status, text: xhr.responseText });
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.ontimeout = () => reject(new Error("Timeout"));
    xhr.send(body); // không tự đặt Content-Type: XHR tự điền multipart kèm boundary
  });
}

function parseJson(text: string) {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

async function send(path: string, init: RequestInit, auth: boolean, logoutOn401 = true) {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };

  if (auth) {
    const token = await storage.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const url = `${API_URL}${path}`;
  let status: number;
  let data: any;
  try {
    if (Platform.OS !== "web" && init.body instanceof FormData) {
      const res = await sendFormWithXhr(url, init.method ?? "POST", headers, init.body);
      status = res.status;
      data = parseJson(res.text);
    } else {
      const res = await fetch(url, { ...init, headers });
      status = res.status;
      data = await res.json().catch(() => null);
    }
  } catch {
    throw new ApiError("Không kết nối được tới server");
  }

  if (status < 200 || status >= 300) {
    if (status === 401 && auth && logoutOn401) {
      await storage.removeToken();
      onUnauthorized?.();
    }
    const error = new ApiError(data?.message || "Đã có lỗi xảy ra");
    error.status = status;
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