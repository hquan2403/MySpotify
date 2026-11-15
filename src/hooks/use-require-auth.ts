import { useAuthPromptStore } from "@/store/auth-prompt.store";
import { useAuthStore } from "@/store/auth.store";
import { useCallback } from "react";

// Dùng: const requireAuth = useRequireAuth();
//       requireAuth(() => làmGìĐó());
// Đã đăng nhập → chạy action. Chưa → hiện popup mời đăng nhập.
export function useRequireAuth() {
  const user = useAuthStore((s) => s.user);
  const openPrompt = useAuthPromptStore((s) => s.open);

  return useCallback(
    (action: () => void) => {
      if (user) action();
      else openPrompt();
    },
    [user, openPrompt]
  );
}