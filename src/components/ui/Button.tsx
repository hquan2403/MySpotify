import { ActivityIndicator, Pressable, Text } from "react-native";

type Props = {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "outline" | "ghost";
  loading?: boolean;
  disabled?: boolean;
};

const container = {
  primary: "bg-green-500 active:bg-green-600",
  outline: "border border-neutral-600 active:bg-neutral-800",
  ghost: "active:opacity-60",
};
const label = { primary: "text-black", outline: "text-white", ghost: "text-neutral-300" };

export default function Button({ title, onPress, variant = "primary", loading, disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`h-12 items-center justify-center rounded-full px-6 ${container[variant]} ${
        disabled ? "opacity-50" : ""
      }`}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? "#000" : "#fff"} />
      ) : (
        <Text className={`text-base font-bold ${label[variant]}`}>{title}</Text>
      )}
    </Pressable>
  );
}