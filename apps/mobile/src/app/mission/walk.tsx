import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { Pedometer } from "expo-sensors";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { numberEnter, numberExit } from "@/features/mission/countTransition";
import { MISSION_EASE, MissionShell } from "@/features/mission/MissionShell";

const GOAL = 10;

// 배경·고양이 원본은 360 × 800 시안 기준
const DESIGN = { width: 360, height: 800, haloY: 281, ring: 300 } as const;
/** 걸음 진행에 따라 하늘색 → 노란색. [이미지, 완전히 보이는 걸음 구간] */
const BACKGROUNDS: [number, number, number][] = [
  [require("../../../assets/images/missions/walk/bg_02_step1.webp"), 0, 1],
  [require("../../../assets/images/missions/walk/bg_03_step5.webp"), 1, 5],
  [require("../../../assets/images/missions/walk/bg_04_step7.webp"), 5, 7],
  [require("../../../assets/images/missions/walk/bg_05_step10.webp"), 7, 10],
];
const BASE_BACKGROUND = require("../../../assets/images/missions/walk/bg_01_start.webp");

/** 걷는 한 주기 24프레임을 6 × 4로 붙인 시트. 영상 속 이동 속도를 지켜야 발이 미끄러지지 않는다 */
const CAT = {
  sheet: require("../../../assets/images/missions/walk/cat_walk_grid.webp"),
  cols: 6,
  rows: 4,
  frames: 24,
  fps: 24,
  width: 174,
  height: 210,
  /** 시안 px/초 (영상 속 108.05px/초 × 0.457) */
  speed: 49.4,
} as const;

const enter = numberEnter({
  distance: 12,
  duration: 280,
  delay: 30,
  easing: MISSION_EASE,
  scale: 0.97,
});
const exit = numberExit({ distance: 12, duration: 180, easing: MISSION_EASE, scale: 0.97 });

/** 10걸음 걷기: 만보기로 걸음을 세는 동안 배경이 노랗게 물들고 고양이가 화면을 가로질러 걷는다 */
export default function WalkScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [steps, setSteps] = useState(0);
  const [available, setAvailable] = useState(true);
  const count = Math.min(steps, GOAL);
  const complete = count >= GOAL;

  useEffect(() => {
    let subscription: { remove: () => void } | null = null;
    let cancelled = false;
    (async () => {
      const ok = await Pedometer.isAvailableAsync().catch(() => false);
      if (cancelled) return;
      if (!ok) {
        setAvailable(false);
        return;
      }
      // 권한을 거부하면 걸음이 들어오지 않아 미션을 끝낼 수 없으니 화면 누르기로 센다
      const { granted } = await Pedometer.requestPermissionsAsync().catch(() => ({
        granted: false,
      }));
      if (cancelled) return;
      if (!granted) {
        setAvailable(false);
        return;
      }
      subscription = Pedometer.watchStepCount((result) => setSteps(result.steps));
    })();
    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, []);

  // 배경은 cover로 깔리므로 원(halo)의 위치·크기도 같은 배율로 맞춘다
  const bgScale = Math.max(width / DESIGN.width, height / DESIGN.height);
  const haloY = height / 2 + (DESIGN.haloY - DESIGN.height / 2) * bgScale - insets.top - 56;
  const ringSize = DESIGN.ring * bgScale;

  const progress = useSharedValue(0);
  const ring1 = useSharedValue(1);
  const ring2 = useSharedValue(1);
  const bounce = useSharedValue(1);
  const introOut = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(count, { duration: 700, easing: Easing.linear });
    if (count === 0) return;
    introOut.value = withTiming(1, { duration: 220, easing: MISSION_EASE });
    if (reduceMotion) return;
    ring1.value = 0;
    ring1.value = withTiming(1, { duration: 700, easing: MISSION_EASE });
    if (count === GOAL) {
      ring2.value = 0;
      ring2.value = withDelay(90, withTiming(1, { duration: 700, easing: MISSION_EASE }));
      // 10!: 작게 튀었다가 빠르게 가라앉는다
      bounce.value = withDelay(
        120,
        withSequence(
          withTiming(1.06, { duration: 100, easing: MISSION_EASE }),
          withTiming(0.985, { duration: 140 }),
          withTiming(1.01, { duration: 140 }),
          withTiming(1, { duration: 200 }),
        ),
      );
    }
  }, [count, reduceMotion, progress, ring1, ring2, bounce, introOut]);

  const introStyle = useAnimatedStyle(() => ({
    opacity: 1 - introOut.value,
    transform: [{ translateY: reduceMotion ? 0 : -8 * introOut.value }],
  }));
  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ scale: bounce.value }] }));

  return (
    <MissionShell
      complete={complete}
      background={
        <View style={styles.flex}>
          <Image source={BASE_BACKGROUND} style={StyleSheet.absoluteFill} contentFit="cover" />
          {BACKGROUNDS.map(([source, from, to]) => (
            <BackgroundLayer key={from} source={source} from={from} to={to} progress={progress} />
          ))}
        </View>
      }
    >
      <Pressable
        style={styles.flex}
        disabled={available || complete}
        onPress={() => setSteps((s) => s + 1)}
        accessibilityLabel={available ? undefined : "한 걸음 세기"}
      >
        <View style={[styles.halo, { top: haloY }]}>
          <Ring progress={ring1} size={ringSize} big={complete} />
          <Ring progress={ring2} size={ringSize} big />
          <Animated.View style={[styles.intro, introStyle]} accessibilityElementsHidden={count > 0}>
            <Text variant="title2_b_24" color="fg-inverse-primary" align="center">
              {available
                ? "만보기가 켜져있어요\n10걸음 걷기 시작!"
                : "화면을 눌러\n한 걸음씩 세어 보세요"}
            </Text>
          </Animated.View>
          {count > 0 ? (
            <Animated.View style={bounceStyle} accessibilityLiveRegion="polite">
              <Animated.View key={count} entering={enter} exiting={exit} style={styles.number}>
                <Text variant="head1_b_44" color="fg-inverse-primary">
                  {complete ? `${GOAL}!` : String(count)}
                </Text>
              </Animated.View>
            </Animated.View>
          ) : null}
        </View>
        <View style={styles.flex} />
        <WalkingCat screenWidth={width} finished={complete} />
      </Pressable>
    </MissionShell>
  );
}

function BackgroundLayer({
  source,
  from,
  to,
  progress,
}: {
  source: number;
  from: number;
  to: number;
  progress: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, (progress.value - from) / (to - from))),
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" />
    </Animated.View>
  );
}

/** 걸음마다 한 번 퍼지는 링 (10걸음에서는 두 겹) */
function Ring({
  progress,
  size,
  big,
}: {
  progress: SharedValue<number>;
  size: number;
  big: boolean;
}) {
  const style = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: p >= 1 ? 0 : (big ? 0.6 : 0.45) * (1 - p),
      transform: [{ scale: 0.96 + (big ? 0.2 : 0.12) * p }],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ring,
        { width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 },
        style,
      ]}
    />
  );
}

/** 걷기 스프라이트. 화면 왼쪽 밖에서 들어와 오른쪽으로 나가고, 미션 중에는 다시 왼쪽에서 들어온다 */
function WalkingCat({ screenWidth, finished }: { screenWidth: number; finished: boolean }) {
  const scale = screenWidth / DESIGN.width;
  const catWidth = CAT.width * scale;
  const catHeight = CAT.height * scale;
  const speed = CAT.speed * scale;

  const x = useSharedValue(-catWidth);
  const elapsed = useSharedValue(0);
  const done = useSharedValue(false);
  useEffect(() => {
    done.value = finished;
  }, [finished, done]);

  useFrameCallback((frame) => {
    const dt = (frame.timeSincePreviousFrame ?? 16) / 1000;
    if (x.value > screenWidth && done.value) return;
    elapsed.value += dt;
    const next = x.value + speed * dt;
    x.value = next > screenWidth && !done.value ? -catWidth : next;
  });

  const laneStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const sheetStyle = useAnimatedStyle(() => {
    const index = Math.floor(elapsed.value * CAT.fps) % CAT.frames;
    return {
      transform: [
        { translateX: -(index % CAT.cols) * catWidth },
        { translateY: -Math.floor(index / CAT.cols) * catHeight },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width: catWidth, height: catHeight }, styles.cat, laneStyle]}
    >
      <Animated.View style={sheetStyle}>
        <Image
          source={CAT.sheet}
          style={{ width: catWidth * CAT.cols, height: catHeight * CAT.rows }}
          contentFit="fill"
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  halo: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  ring: {
    position: "absolute",
    left: "50%",
    top: 0,
    borderRadius: tokens.radius.pill,
    borderWidth: 2,
    borderColor: tokens.palette["white-alpha-800"],
  },
  intro: { position: "absolute", top: -34, left: 0, right: 0 },
  number: { position: "absolute", top: -28, alignSelf: "center" },
  cat: { overflow: "hidden" },
});
