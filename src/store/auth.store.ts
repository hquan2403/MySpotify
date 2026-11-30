import { setUnauthorizedHandler } from "@/services/api";
import { getTokenFromResponse, loginApi } from "@/services/authApi";
import { getMyProfileApi, logoutApi } from "@/services/userApi";
import { usePlayerStore } from "@/store/player.store";
import { storage } from "@/utils/storage";
import { create } from "zustand";

type AuthState = {
  user: any | null;
  isReady: boolean;
  refreshProfile: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restore: () => Promise<void>;
  setUser: (patch: Partial<any>) => void;
  
};

export const useAuthStore = create<AuthState>((set) => {
  // Token hết hạn / sai -> đăng xuất
  setUnauthorizedHandler(() => set({ user: null }));

  return {
    user: null,
    isReady: false,

    async login(email, password) {
      const data = await loginApi({ email, password });
      const token = getTokenFromResponse(data);
      if (!token) {
        throw new Error("Server không trả về token");
      }
      await storage.setToken(token);
      try {
        const profile = await getMyProfileApi();
        set({ user: profile });
      } catch (e) {
        await storage.removeToken();
        throw e;
      }
    },

    async logout() {
      await logoutApi().catch(() => {}); // báo server hủy token; lỗi mạng vẫn đăng xuất
      usePlayerStore.getState().stop();
      await storage.removeToken();
      set({ user: null });
    },

    // Chạy 1 lần khi mở app
    async restore() {
      try {
        const token = await storage.getToken();
        if (token) set({ user: await getMyProfileApi() });
      } catch {
        await storage.removeToken();
      } finally {
        set({ isReady: true });
      }
    },

    async refreshProfile() {
      const profile = await getMyProfileApi();
      set((s) => ({ user: { ...s.user, ...profile } }));
    },
    
    setUser(patch) {
      set((s) => ({ user: { ...s.user, ...patch } }));
    },
  };
});