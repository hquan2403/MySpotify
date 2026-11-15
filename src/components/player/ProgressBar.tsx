import { formatTime } from "@/utils/format-time";
import { useRef, useState } from "react";
import { LayoutChangeEvent, PanResponder, Text, View } from "react-native";

type Props = {
  position: number; // giây
  duration: number; // giây
  onSeek?: (seconds: number) => void;
  showTime?: boolean;
};

export default function ProgressBar({ position, duration, onSeek, showTime = true }: Props) {
  const [width, setWidth] = useState(0);
  const [dragRatio, setDragRatio] = useState<number | null>(null);

  // Giữ giá trị mới nhất cho PanResponder (nó chỉ tạo một lần)
  const widthRef = useRef(0);
  const durationRef = useRef(0);
  const onSeekRef = useRef(onSeek);
  const startX = useRef(0);
  widthRef.current = width;
  durationRef.current = duration;
  onSeekRef.current = onSeek;

  function toRatio(x: number) {
    if (!widthRef.current || !isFinite(x)) return 0;
    return Math.min(1, Math.max(0, x / widthRef.current));
  }

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,

      onPanResponderGrant: (e) => {
        startX.current = e.nativeEvent.locationX;
        setDragRatio(toRatio(startX.current));
      },
      onPanResponderMove: (_, g) => {
        setDragRatio(toRatio(startX.current + g.dx));
      },
      onPanResponderRelease: (_, g) => {
        const ratio = toRatio(startX.current + g.dx);
        setDragRatio(null);
        const d = durationRef.current;
        if (d > 0 && isFinite(d)) onSeekRef.current?.(ratio * d);
      },
      onPanResponderTerminate: () => setDragRatio(null),
    })
  ).current;

  const safeDuration = duration > 0 && isFinite(duration) ? duration : 0;
  const playRatio = safeDuration ? Math.min(1, position / safeDuration) : 0;
  const ratio = dragRatio ?? playRatio;
  const shownPosition = dragRatio !== null ? dragRatio * safeDuration : position;

  function onLayout(e: LayoutChangeEvent) {
    setWidth(e.nativeEvent.layout.width);
  }

  return (
    <View className="gap-1">
      {/* Vùng chạm cao 28px để dễ kéo */}
      <View
        onLayout={onLayout}
        {...pan.panHandlers}
        style={{ height: 28, justifyContent: "center" }}
      >
        <View style={{ height: 4, borderRadius: 2, backgroundColor: "#404040" }}>
          <View
            style={{ width: `${ratio * 100}%`, height: 4, borderRadius: 2, backgroundColor: "#fff" }}
          />
        </View>
        {/* Nút tròn */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: `${ratio * 100}%`,
            marginLeft: -6,
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: "#fff",
          }}
        />
      </View>

      {showTime && (
        <View className="flex-row justify-between">
          <Text className="text-xs text-neutral-400">{formatTime(shownPosition)}</Text>
          <Text className="text-xs text-neutral-400">{formatTime(safeDuration)}</Text>
        </View>
      )}
    </View>
  );
}