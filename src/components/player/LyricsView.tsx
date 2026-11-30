import { useLyrics } from "@/hooks/use-lyrics";
import { usePlayerStore } from "@/store/player.store";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";

const ROW_HEIGHT = 72; // cố định để getItemLayout tính đúng vị trí cuộn

export default function LyricsView({ height = 360 }: { height?: number }) {
  const song = usePlayerStore((s) => s.current);
  const position = usePlayerStore((s) => s.position); // giây
  const seek = usePlayerStore((s) => s.seek);
  const { data, isLoading, isError } = useLyrics(song?.id);

  const listRef = useRef<FlatList>(null);
  const [userScrolling, setUserScrolling] = useState(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pad = height / 3; // khoảng trống trên/dưới để dòng đầu/cuối cuộn được vào giữa

  // Người dùng thả tay → 2.5 giây sau tự cuộn theo nhạc trở lại
  function resumeAutoScroll() {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setUserScrolling(false), 2500);
  }
  useEffect(() => () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  }, []);

  const lines = data?.lines ?? [];
  const synced = !!data?.synced;

  // Dòng đang hát = dòng cuối cùng có timeMs <= thời điểm hiện tại
  const current = useMemo(() => {
    if (!synced) return -1;
    const nowMs = position * 1000;
    let idx = -1;
    for (let i = 0; i < lines.length; i++) {
      if ((lines[i].timeMs ?? Infinity) <= nowMs) idx = i;
      else break;
    }
    return idx;
  }, [position, lines, synced]);

  // Tự cuộn dòng đang hát vào giữa khung
  useEffect(() => {
    if (current < 0 || userScrolling) return;
    listRef.current?.scrollToIndex({ index: current, animated: true, viewPosition: 0.4 });
  }, [current, userScrolling]);

  // Đổi bài thì về đầu
  useEffect(() => {
    if (lines.length > 0) listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [song?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) return <View style={{ height }} className="items-center justify-center"><ActivityIndicator color="#fff" /></View>;

  if (isError || lines.length === 0)
    return (
      <View style={{ height }} className="items-center justify-center">
        <Text className="text-neutral-400">Bài hát này chưa có lời.</Text>
      </View>
    );

  return (
    <View style={{ height }}>
      <FlatList
        ref={listRef}
        data={lines}
        keyExtractor={(_, i) => String(i)}
        showsVerticalScrollIndicator={false}
        getItemLayout={(_, index) => ({ length: ROW_HEIGHT, offset: pad + ROW_HEIGHT * index, index })}
        ListHeaderComponent={<View style={{ height: pad }} />}
        ListFooterComponent={<View style={{ height: pad }} />}
        onScrollBeginDrag={() => {
          if (resumeTimer.current) clearTimeout(resumeTimer.current);
          setUserScrolling(true);
        }}
        onScrollEndDrag={resumeAutoScroll}
        onMomentumScrollBegin={() => {
          if (resumeTimer.current) clearTimeout(resumeTimer.current);
        }}
        onMomentumScrollEnd={resumeAutoScroll}
        onScrollToIndexFailed={() => {}}
        renderItem={({ item, index }) => {
          const active = index === current;
          const passed = synced && index < current;
          const canSeek = synced && item.timeMs != null;
          return (
            <Pressable
              disabled={!canSeek}
              onPress={() => seek((item.timeMs as number) / 1000)}
              style={{ height: ROW_HEIGHT, justifyContent: "center", paddingHorizontal: 8 }}
            >
            <Text
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                style={{
                    textAlign: "center",
                    fontWeight: "800",
                    color: !synced
                    ? "rgba(255,255,255,0.9)"
                    : active
                    ? "#ffffff"
                    : passed
                    ? "rgba(255,255,255,0.35)"
                    : "rgba(255,255,255,0.6)",
                    fontSize: !synced ? 18 : active ? 26 : 20,
                }}
                >
                {item.text || "♪"}
            </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}