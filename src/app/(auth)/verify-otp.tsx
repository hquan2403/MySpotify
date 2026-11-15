import Field from "@/components/ui/Field";
import { resendOtpApi, verifyOtpApi } from "@/services/authApi";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VerifyOtp() {
  const router = useRouter();
  const { email = "" } = useLocalSearchParams<{ email?: string }>();

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function onVerify() {
    if (!otp.trim()) {
      setError("Vui lòng nhập mã OTP.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await verifyOtpApi({ email, otpCode: otp.trim() });
      router.replace({ pathname: "/login", params: { email, verified: "1" } });
    } catch (e: any) {
      setError(e?.message ?? "Mã OTP không đúng hoặc đã hết hạn.");
    } finally {
      setLoading(false);
    }
  }

  async function onResend() {
    setError("");
    setInfo("");
    try {
      await resendOtpApi({ email });
      setInfo("Đã gửi lại mã OTP.");
    } catch (e: any) {
      setError(e?.message ?? "Không gửi lại được mã.");
    }
  }

  return (
    <SafeAreaView className="flex-1 justify-center bg-[#121212] p-6">
      <View className="mb-8 items-center gap-2">
        <Text className="text-3xl font-bold text-white">Xác thực email</Text>
        <Text className="text-center text-neutral-400">
          Nhập mã OTP đã gửi tới {email}
        </Text>
      </View>

      <View className="gap-4">
        <Field label="Mã OTP" value={otp} onChangeText={setOtp}
          placeholder="123456" keyboardType="number-pad" onSubmitEditing={onVerify} />

        {!!error && <Text className="text-red-400">{error}</Text>}
        {!!info && <Text className="text-green-400">{info}</Text>}

        <Pressable onPress={onVerify} disabled={loading}
          className="mt-2 h-12 items-center justify-center rounded-full bg-green-500 active:bg-green-600">
          {loading ? <ActivityIndicator color="#000" /> : <Text className="text-base font-bold text-black">Xác thực</Text>}
        </Pressable>

        <Pressable onPress={onResend} className="items-center py-2">
          <Text className="text-neutral-300">Gửi lại mã</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}