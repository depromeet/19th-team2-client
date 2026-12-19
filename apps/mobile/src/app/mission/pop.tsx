import { Canvas, Picture, useImage } from "@shopify/react-native-skia";
import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { useEffect, useRef, useState } from "react";
import { type GestureResponderEvent, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { MissionShell, useMissionStage } from "@/features/mission/MissionShell";
import { MissionDim, MissionGuide, MissionProgress } from "@/features/mission/missions/MissionHud";
import { PopGame } from "@/features/mission/missions/popGame";
import { useFrameLoop, vibrate } from "@/features/mission/missions/skia";
import { useSounds } from "@/features/mission/missions/useSounds";

const TEXTURE = require("../../../assets/missions/pop-bubbles.jpg");
const SOUNDS = {
  pop1: require("../../../assets/missions/sounds/pop-1.m4a"),
  pop2: require("../../../assets/missions/sounds/pop-2.m4a"),
  pop3: require("../../../assets/missions/sounds/pop-3.m4a"),
  pop4: require("../../../assets/missions/sounds/pop-4.m4a"),
  creak: require("../../../assets/missions/sounds/creak.m4a"),
};
const POPS = ["pop1", "pop2", "pop3", "pop4"] as const;
// 빠르게 연달아 터뜨려도 소리가 끊기지 않게 플레이어를 몇 개씩 돌려 쓴다
const VOICES = { pop1: 2, pop2: 2, pop3: 2, pop4: 2, creak: 2 };
/** 진행 막대 줄 높이(20) + 시안 여백 18 */
const GRID_GAP = tokens.spacing[24] + 20 + 18;

/** 뽁뽁이 (핸드오프 pop.html): 버블을 하나씩 눌러 모두 터뜨리면 끝난다. 12%는 한 번에 안 터진다 */
export default function PopScreen() {
  return (
    <MissionShell>
      <Pop />
    </MissionShell>
  );
}

function Pop() {
  const { started, complete, navHeight } = useMissionStage();
  const texture = useImage(TEXTURE);
  const sounds = useSounds(SOUNDS, VOICES);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [game, setGame] = useState<PopGame | null>(null);
  const [progress, setProgress] = useState({ count: 0, total: 0 });
  const [touched, setTouched] = useState(false);
  const [toast, setToast] = useState<{ x: number; y: number; key: number } | null>(null);
  const finished = useRef(false);

  useEffect(() => {
    if (!texture || !size) return;
    const next = new PopGame(texture);
    next.layout(size.width, size.height, navHeight + GRID_GAP);
    setGame(next);
    setProgress({ count: 0, total: next.total });
  }, [texture, size, navHeight]);

  const { picture, kick } = useFrameLoop(game ? (canvas, now) => game.frame(canvas, now) : null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 600);
    return () => clearTimeout(timer);
  }, [toast]);

  const onTouch = (e: GestureResponderEvent) => {
    if (!game || !started || finished.current) return;
    const now = performance.now() / 1000;
    for (const touch of e.nativeEvent.changedTouches) {
      const result = game.tap(touch.pageX, touch.pageY, now);
      if (result.kind === "none") continue;
      setTouched(true);
      if (result.kind === "squish") {
        sounds.play("creak", 0.35);
        vibrate(8);
        setToast({ x: result.x, y: result.y, key: now });
      } else {
        sounds.play(POPS[Math.floor(Math.random() * POPS.length)] ?? "pop1");
        vibrate(14);
        setProgress({ count: result.count, total: result.total });
        if (result.count === result.total && !finished.current) {
          finished.current = true;
          setTimeout(complete, 700);
        }
      }
      kick();
    }
  };

  return (
    <View
      style={styles.root}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (!size || Math.abs(size.width - width) > 40 || Math.abs(size.height - height) > 120)
          setSize({ width, height });
      }}
      onTouchStart={onTouch}
    >
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Picture picture={picture} />
      </Canvas>
      {progress.total > 0 ? (
        <MissionProgress count={progress.count} total={progress.total} tone="primary" />
      ) : null}
      {toast ? <Toast key={toast.key} x={toast.x} y={toast.y} /> : null}
      <MissionGuide text="버블을 하나씩 눌러서 터뜨려 보세요" visible={!touched} />
      <MissionDim tone="full" />
    </View>
  );
}

/** 안 터진 버블을 눌렀을 때 손가락 위에 0.6초 뜨는 "꾹…" */
function Toast({ x, y }: { x: number; y: number }) {
  const opacity = useSharedValue(0);
  useEffect(() => {
    opacity.value = withSequence(
      withTiming(1, { duration: 200 }),
      withDelay(200, withTiming(0, { duration: 200 })),
    );
  }, [opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, { left: x - 18, top: y - 56 }, style]}
    >
      <Text variant="sub4_b_14" color="gray-1000">
        꾹…
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  toast: {
    position: "absolute",
    paddingTop: 3,
    paddingBottom: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: tokens.palette["primary-50"],
  },
});
