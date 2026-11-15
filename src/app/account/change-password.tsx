import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { changePasswordApi, requestChangePasswordOtpApi } from "@/services/userApi";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text } from "react-native";

export default function ChangePassword() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);

  const [step, setStep] = useState<1 | 2>(1);
  const [current, setCurrent] = useState("");
  const [otp, setOtp] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendOtp() {
    if (!current) return setError("Vui lòng nhập mật khẩu hiện tại.");
    setError("");
    setLoading(true);
    try {
      await requestChangePasswordOtpApi({ currentPassword: current });
      setStep(2);
    } catch (e: any) {
      setError(e?.message === "Password does not match" ? "Mật khẩu hiện tại không đúng." : e?.message);
    } finally {
      setLoading(false);
    }
  }

  async function confirmChange() {
    if (!otp.trim()) return setError("Vui lòng nhập mã OTP.");
    if (newPw.length < 6 || newPw.length > 72) return setError("Mật khẩu mới từ 6 đến 72 ký tự.");
    if (newPw !== confirm) return setError("Mật khẩu nhập lại không khớp.");

    setError("");
    setLoading(true);
    try {
      await changePasswordApi({ otpCode: otp.trim(), newPassword: newPw });
      // Server đã xóa phiên → đăng xuất và về trang chủ
      await logout();
      router.dismissAll?.();
      router.replace("/login");
    } catch (e: any) {
      setError(e?.message ?? "Có lỗi xảy ra.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
      {step === 1 ? (
        <>
          <Text className="text-neutral-400">
            Nhập mật khẩu hiện tại, mã xác thực sẽ được gửi tới email của bạn.
          </Text>
          <Field label="Mật khẩu hiện tại" value={current} onChangeText={setCurrent}
            secureTextEntry onSubmitEditing={sendOtp} />
          {!!error && <Text className="text-red-400">{error}</Text>}
          <Button title="Gửi mã OTP" loading={loading} onPress={sendOtp} />
        </>
      ) : (
        <>
          <Text className="text-neutral-400">Nhập mã OTP trong email và mật khẩu mới.</Text>
          <Field label="Mã OTP" value={otp} onChangeText={setOtp} keyboardType="number-pad" placeholder="123456" />
          <Field label="Mật khẩu mới" value={newPw} onChangeText={setNewPw} secureTextEntry />
          <Field label="Nhập lại mật khẩu mới" value={confirm} onChangeText={setConfirm}
            secureTextEntry onSubmitEditing={confirmChange} />
          {!!error && <Text className="text-red-400">{error}</Text>}
          <Button title="Đổi mật khẩu" loading={loading} onPress={confirmChange} />
          <Button title="Quay lại" variant="ghost" onPress={() => { setStep(1); setError(""); setOtp(""); }} />
        </>
      )}
    </ScrollView>
  );
}