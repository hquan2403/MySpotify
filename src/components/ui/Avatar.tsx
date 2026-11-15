import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";

type Props = { uri?: string | null; name?: string; size?: number };

export default function Avatar({ uri, name = "?", size = 48 }: Props) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [uri]);

  const style = { width: size, height: size, borderRadius: size / 2 };

  if (uri && !failed) {
    return <Image source={{ uri }} style={style} onError={() => setFailed(true)} />;
  }
  return (
    <View style={style} className="items-center justify-center bg-green-500">
      <Text style={{ fontSize: size * 0.4 }} className="font-bold text-black">
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}