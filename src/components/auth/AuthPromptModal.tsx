import { useAuthPromptStore } from "@/store/auth-prompt.store";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Modal, Pressable, Text, View } from "react-native";

export default function AuthPromptModal() {
  const router = useRouter();
  const visible = useAuthPromptStore((s) => s.visible);
  const close = useAuthPromptStore((s) => s.close);

  function go(path: "/login" | "/register") {
    close();
    setTimeout(() => router.push(path), 250); // đợi popup đóng xong
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <Pressable
        onPress={close}
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 24 }}
      >
        <Pressable onPress={() => {}} className="gap-4 rounded-2xl bg-neutral-900 p-6">
          <View className="items-center gap-2">
            <Ionicons name="musical-notes" size={40} color="#22c55e" />
            <Text className="text-center text-xl font-bold text-white">Đăng nhập để tiếp tục</Text>
            <Text className="text-center text-neutral-400">
              Tạo tài khoản hoặc đăng nhập để nghe nhạc, lưu playlist và nhiều hơn nữa.
            </Text>
          </View>

          <Pressable onPress={() => go("/login")}
            className="h-12 items-center justify-center rounded-full bg-green-500 active:bg-green-600">
            <Text className="font-bold text-black">Đăng nhập</Text>
          </Pressable>

          <Pressable onPress={() => go("/register")}
            className="h-12 items-center justify-center rounded-full border border-neutral-600 active:bg-neutral-800">
            <Text className="font-bold text-white">Đăng ký</Text>
          </Pressable>

          <Pressable onPress={close} className="items-center py-1">
            <Text className="text-neutral-400">Để sau</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}