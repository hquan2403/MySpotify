import { Pressable, ScrollView, Text } from "react-native";

type Option = { key: string; label: string };
type Props = { options: readonly Option[]; value: string; onChange: (key: string) => void };

export default function FilterChips({ options, value, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {options.map((o) => {
        const active = value === o.key;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            className={`rounded-full px-4 py-2 ${active ? "bg-green-500" : "bg-neutral-800"}`}
          >
            <Text className={`text-sm font-semibold ${active ? "text-black" : "text-white"}`}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}