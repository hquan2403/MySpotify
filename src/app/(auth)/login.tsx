import Field from "@/components/ui/Field";
import { useAuthStore } from "@/store/auth.store";
import { Ionicons } from "@expo/vector-icons";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; verified?: string }>();
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState(params.email ?? "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit() {
    if (!email.trim() || !password) {
      setError("Vui lòng nhập email và mật khẩu.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace("/");
    } catch (e: any) {
      setError(e?.message ?? "Đăng nhập thất bại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-[#121212]">
      <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} hitSlop={10} className="absolute left-4 top-12 z-10">
        <Ionicons name="close" size={28} color="#fff" />
      </Pressable>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }}
      >
        <View className="mb-8 items-center gap-2">
          <Text className="text-4xl font-bold text-white">MySpotify 🎵</Text>
          <Text className="text-neutral-400">Đăng nhập để tiếp tục</Text>
        </View>

        <View className="gap-4">
          {params.verified === "1" && (
            <Text className="text-green-400">Xác thực thành công! Hãy đăng nhập.</Text>
          )}

          <Field label="Email" value={email} onChangeText={setEmail}
            placeholder="email@vidu.com" keyboardType="email-address" />
          <Field label="Mật khẩu" value={password} onChangeText={setPassword}
            placeholder="••••••••" secureTextEntry onSubmitEditing={onSubmit} />
          <Link href="/forgot-password" asChild>
            <Text className="self-end text-sm text-neutral-300">Quên mật khẩu?</Text>
          </Link>
          {!!error && <Text className="text-red-400">{error}</Text>}

          <Pressable onPress={onSubmit} disabled={loading}
            className="mt-2 h-12 items-center justify-center rounded-full bg-green-500 active:bg-green-600">
            {loading ? <ActivityIndicator color="#000" /> : <Text className="text-base font-bold text-black">Đăng nhập</Text>}
          </Pressable>

          <View className="mt-4 flex-row justify-center gap-1">
            <Text className="text-neutral-400">Chưa có tài khoản?</Text>
            <Link href="/register" replace asChild>
              <Text className="font-semibold text-white">Đăng ký</Text>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}