import { useEffect, useState } from "react";
import { Platform } from "react-native";

const cache = new Map<string, string>();
const DEFAULT = "#3a3a3a";

// Màu dự phòng ổn định theo khóa (khi không đọc được ảnh)
function hashColor(key: string) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return `hsl(${h % 360}, 45%, 32%)`;
}

// Làm tối màu #rrggbb để chữ trắng luôn dễ đọc
function darken(hex: string, factor = 0.55) {
  const m = /^#?([0-9a-f]{6})/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return `rgb(${r}, ${g}, ${b})`;
}

export function useCoverColor(uri?: string | null, key?: string | number) {
  const fallback = hashColor(String(key ?? uri ?? "x"));
  const [color, setColor] = useState<string>(uri ? cache.get(uri) ?? fallback : DEFAULT);

  useEffect(() => {
    if (!uri) return setColor(DEFAULT);
    const cached = cache.get(uri);
    if (cached) return setColor(cached);
    setColor(fallback);

    let alive = true;
    (async () => {
      try {
        const { getColors } = await import("react-native-image-colors");
        const r: any = await getColors(uri, { fallback, cache: true, key: uri });
        const raw =
          Platform.OS === "ios"
            ? r.background ?? r.primary
            : r.darkVibrant ?? r.dominant ?? r.vibrant ?? r.average;
        if (!raw) return;
        const result = darken(raw);
        cache.set(uri, result);
        if (alive) setColor(result);
      } catch {
        // Expo Go / lỗi đọc ảnh → giữ màu dự phòng
      }
    })();
    return () => {
      alive = false;
    };
  }, [uri]); // eslint-disable-line react-hooks/exhaustive-deps

  return color;
}