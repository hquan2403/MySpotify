import Field from "@/components/ui/Field";
import { registerApi } from "@/services/authApi";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Register() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit() {
    if (!username.trim() || !email.trim() || !password) {
      setError("Vui lòng nhập đầy đủ thông tin.");
      return;
    }
    if (password !== confirm) {
      setError("Mật khẩu nhập lại không khớp.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await registerApi({ username: username.trim(), email: email.trim(), password });
      // Server đã gửi OTP -> sang màn nhập mã
      router.replace({ pathname: "/verify-otp", params: { email: email.trim() } });
    } catch (e: any) {
      setError(e?.message ?? "Đăng ký thất bại.");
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
          <Text className="text-3xl font-bold text-white">Tạo tài khoản</Text>
          <Text className="text-neutral-400">Mã xác thực sẽ được gửi qua email</Text>
        </View>

        <View className="gap-4">
          <Field label="Tên người dùng" value={username} onChangeText={setUsername} placeholder="username" />
          <Field label="Email" value={email} onChangeText={setEmail} placeholder="email@vidu.com" keyboardType="email-address" />
          <Field label="Mật khẩu" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
          <Field label="Nhập lại mật khẩu" value={confirm} onChangeText={setConfirm} placeholder="••••••••" secureTextEntry onSubmitEditing={onSubmit} />

          {!!error && <Text className="text-red-400">{error}</Text>}

          <Pressable onPress={onSubmit} disabled={loading}
            className="mt-2 h-12 items-center justify-center rounded-full bg-green-500 active:bg-green-600">
            {loading ? <ActivityIndicator color="#000" /> : <Text className="text-base font-bold text-black">Đăng ký</Text>}
          </Pressable>

          <View className="mt-4 flex-row justify-center gap-1">
            <Text className="text-neutral-400">Đã có tài khoản?</Text>
            <Link href="/login" replace asChild>
              <Text className="font-semibold text-white">Đăng nhập</Text>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}