import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

type Props = {
  uri: string;
  playing: boolean; // nhạc phát thì video chạy, nhạc dừng thì video dừng
  width: number;
  height: number;
  rounded?: boolean;
};

export default function CanvasVideo({ uri, playing, width, height, rounded }: Props) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = true; // nhạc đã phát bằng trình phát riêng
  });

  useEffect(() => {
    if (playing) player.play();
    else player.pause();
  }, [playing, player]);

  return (
    <View
      style={{
        width,
        height,
        borderRadius: rounded ? 8 : 0,
        overflow: "hidden",
        backgroundColor: "#000",
      }}
    >
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        allowsFullscreen={false}
        allowsPictureInPicture={false}
      />
    </View>
  );
}