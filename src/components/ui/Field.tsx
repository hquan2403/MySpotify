import { Text, TextInput, TextInputProps, View } from "react-native";

export default function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View className="gap-2">
      <Text className="font-semibold text-white">{label}</Text>
      <TextInput
        placeholderTextColor="#6b7280"
        autoCapitalize="none"
        className="h-12 rounded-md bg-neutral-800 px-4 text-white"
        {...props}
      />
    </View>
  );
}