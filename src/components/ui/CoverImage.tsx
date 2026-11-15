import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Image, View } from "react-native";

type Props = { uri?: string | null; size: number; rounded?: "sm" | "full" };

export default function CoverImage({ uri, size, rounded = "sm" }: Props) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [uri]);

  const radius = rounded === "full" ? size / 2 : 6;
  const style = { width: size, height: size, borderRadius: radius };

  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        style={style}
        resizeMode="cover"
        onError={() => {
          console.log("COVER LỖI:", uri);
          setFailed(true);
        }}
      />
    );
  }

  return (
    <View style={style} className="items-center justify-center bg-neutral-700">
      <Ionicons name="musical-note" size={size * 0.4} color="#9ca3af" />
    </View>
  );
}