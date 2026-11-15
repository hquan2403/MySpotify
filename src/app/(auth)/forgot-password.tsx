import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { forgotPasswordApi, resetPasswordApi } from "@/services/authApi";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ForgotPassword() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendOtp() {
    if (!email.trim()) return setError("Vui lòng nhập email.");
    setError("");
    setLoading(true);
    try {
      await forgotPasswordApi({ email: email.trim() });
      setStep(2);
    } catch (e: any) {
      setError(e?.message ?? "Không gửi được mã OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function reset() {
    if (!otp.trim() || newPassword.length < 6) {
      return setError("Nhập mã OTP và mật khẩu mới (tối thiểu 6 ký tự).");
    }
    setError("");
    setLoading(true);
    try {
      await resetPasswordApi({ email: email.trim(), otpCode: otp.trim(), newPassword });
      router.replace({ pathname: "/login", params: { email: email.trim() } });
    } catch (e: any) {
      setError(e?.message ?? "Mã OTP không đúng hoặc đã hết hạn.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-[#121212]">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24, gap: 16 }}
      >
        <Text className="text-center text-3xl font-bold text-white">Quên mật khẩu</Text>

        {step === 1 ? (
          <>
            <Text className="text-center text-neutral-400">Nhập email để nhận mã xác thực.</Text>
            <Field label="Email" value={email} onChangeText={setEmail}
              keyboardType="email-address" placeholder="email@vidu.com" />
            {!!error && <Text className="text-red-400">{error}</Text>}
            <Button title="Gửi mã OTP" loading={loading} onPress={sendOtp} />
          </>
        ) : (
          <>
            <Text className="text-center text-neutral-400">Nhập mã OTP đã gửi tới {email}</Text>
            <Field label="Mã OTP" value={otp} onChangeText={setOtp} keyboardType="number-pad" />
            <Field label="Mật khẩu mới" value={newPassword} onChangeText={setNewPassword}
              secureTextEntry onSubmitEditing={reset} />
            {!!error && <Text className="text-red-400">{error}</Text>}
            <Button title="Đặt lại mật khẩu" loading={loading} onPress={reset} />
          </>
        )}

        <Button title="Quay lại đăng nhập" variant="ghost" onPress={() => router.replace("/login")} />
      </ScrollView>
    </SafeAreaView>
  );
}