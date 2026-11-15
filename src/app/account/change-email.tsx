import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { changeEmailApi, requestChangeEmailOtpApi } from "@/services/userApi";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text } from "react-native";

export default function ChangeEmail() {
  const router = useRouter();
  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  const [step, setStep] = useState<1 | 2>(1);
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendOtp() {
    if (!newEmail.trim()) return setError("Vui lòng nhập email mới.");
    setError("");
    setLoading(true);
    try {
      await requestChangeEmailOtpApi({ newEmail: newEmail.trim() });
      setStep(2);
    } catch (e: any) {
      setError(e?.message ?? "Không gửi được mã OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function confirm() {
    if (!otp.trim()) return setError("Vui lòng nhập mã OTP.");
    setError("");
    setLoading(true);
    try {
      await changeEmailApi({ newEmail: newEmail.trim(), otpCode: otp.trim() });
      await refreshProfile().catch(() => {});
      router.back();
    } catch (e: any) {
      setError(e?.message ?? "Mã OTP không đúng hoặc đã hết hạn.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
      {step === 1 ? (
        <>
          <Text className="text-neutral-400">Mã xác thực sẽ được gửi tới email mới.</Text>
          <Field label="Email mới" value={newEmail} onChangeText={setNewEmail}
            keyboardType="email-address" placeholder="email@vidu.com" />
          {!!error && <Text className="text-red-400">{error}</Text>}
          <Button title="Gửi mã OTP" loading={loading} onPress={sendOtp} />
        </>
      ) : (
        <>
          <Text className="text-neutral-400">Nhập mã OTP đã gửi tới {newEmail}</Text>
          <Field label="Mã OTP" value={otp} onChangeText={setOtp}
            keyboardType="number-pad" placeholder="123456" />
          {!!error && <Text className="text-red-400">{error}</Text>}
          <Button title="Xác nhận đổi email" loading={loading} onPress={confirm} />
          <Button title="Nhập lại email" variant="ghost" onPress={() => { setStep(1); setOtp(""); setError(""); }} />
        </>
      )}
    </ScrollView>
  );
}