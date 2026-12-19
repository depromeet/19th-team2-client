import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MISSION_EASE, useMissionStage } from "@/features/mission/MissionShell";

type MissionGuideProps = {
  text: string;
  /** false가 되면 0.5초에 걸쳐 사라진다 */
  visible?: boolean;
  /** 뽁뽁이·고양이·싱잉볼처럼 글자 뒤에 아래쪽 어둠을 깐다 */
  shade?: boolean;
};

/** 화면 아래 안내 문구 (핸드오프 .pz_bottom / .pz_guide). 완료 영역이 올라오면 같이 사라진다 */
export function MissionGuide({ text, visible = true, shade = true }: MissionGuideProps) {
  const insets = useSafeAreaInsets();
  const { done } = useMissionStage();
  const shown = visible && !done;
  const opacity = useSharedValue(shown ? 1 : 0);
  useEffect(() => {
    opacity.value = withTiming(shown ? 1 : 0, { duration: 500 });
  }, [shown, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.guide,
        shade && styles.shade,
        { paddingBottom: Math.max(tokens.spacing[32], insets.bottom) },
        style,
      ]}
    >
      <Text variant="body2_r_14" color="white-alpha-900" align="center">
        {text}
      </Text>
    </Animated.View>
  );
}

type MissionProgressProps = {
  count: number;
  total: number;
  /** 뽁뽁이는 보라 6px, 트리는 흰색 4px */
  tone: "primary" | "white";
  visible?: boolean;
};

/** 내비게이션 아래 진행 막대 + "n / total" (핸드오프 .pz_prog) */
export function MissionProgress({ count, total, tone, visible = true }: MissionProgressProps) {
  const { navHeight } = useMissionStage();
  const reduceMotion = useReducedMotion();
  const ratio = total > 0 ? Math.min(1, count / total) : 0;
  const width = useSharedValue(ratio);
  const bump = useSharedValue(1);
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    // 원본: 뽁뽁이는 width .25s(기본 ease), 트리는 .6s 강한 ease-out
    width.value = withTiming(
      ratio,
      tone === "primary"
        ? { duration: 250, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }
        : { duration: 600, easing: MISSION_EASE },
    );
  }, [ratio, tone, width]);
  useEffect(() => {
    if (count === 0 || tone !== "primary" || reduceMotion) return;
    bump.value = withSequence(
      withTiming(1.15, { duration: 125 }),
      withTiming(1, { duration: 125 }),
    );
  }, [count, tone, bump, reduceMotion]);
  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, { duration: 800 });
  }, [visible, opacity]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));
  const bumpStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));
  const rootStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const primary = tone === "primary";

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.progress, { top: navHeight + tokens.spacing[24] }, rootStyle]}
    >
      <View style={[styles.bar, primary ? styles.barPrimary : styles.barWhite]}>
        <Animated.View
          style={[styles.fill, primary ? styles.fillPrimary : styles.fillWhite, fillStyle]}
        />
      </View>
      <View style={styles.count}>
        <Animated.View style={bumpStyle}>
          <Text variant="body1_m_14" color="gray-50">
            {String(count)}
          </Text>
        </Animated.View>
        <Text variant="body1_m_14" color={primary ? "gray-400" : "white-alpha-700"}>
          {` / ${total}`}
        </Text>
      </View>
    </Animated.View>
  );
}

type MissionDimProps = {
  /** 뽁뽁이·고양이는 화면 전체를 살짝, 트리는 아래만 짙게 덮는다 */
  tone: "full" | "bottom";
};

/** 미션을 마치면 완료 영역 뒤를 어둡게 덮고 입력을 막는다 (핸드오프 .pz_dim) */
export function MissionDim({ tone }: MissionDimProps) {
  const { done } = useMissionStage();
  const opacity = useSharedValue(0);
  useEffect(() => {
    if (done) opacity.value = withTiming(1, { duration: tone === "full" ? 1000 : 1200 });
  }, [done, tone, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      pointerEvents={done ? "auto" : "none"}
      style={[StyleSheet.absoluteFill, tone === "full" ? styles.dimFull : styles.dimBottom, style]}
    />
  );
}

const styles = StyleSheet.create({
  dimFull: {
    experimental_backgroundImage:
      "linear-gradient(0deg, rgba(10,10,11,0.9) 0%, rgba(10,10,11,0.62) 28%, rgba(10,10,11,0.3) 58%, rgba(10,10,11,0.18) 100%)",
  },
  dimBottom: {
    experimental_backgroundImage:
      "linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 16%, rgba(0,0,0,0) 30%)",
  },
  guide: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: tokens.spacing[40],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  shade: {
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["gray-1000"]}00 0%, ${tokens.palette["gray-1000"]}C7 60%)`,
  },
  progress: {
    position: "absolute",
    left: tokens.spacing["side-margin"],
    right: tokens.spacing["side-margin"],
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
  },
  bar: { flex: 1, overflow: "hidden" },
  barPrimary: { height: 6, borderRadius: 3, backgroundColor: tokens.palette["white-alpha-100"] },
  barWhite: { height: 4, borderRadius: 2, backgroundColor: tokens.palette["white-alpha-200"] },
  fill: { height: "100%" },
  fillPrimary: {
    borderRadius: 3,
    backgroundColor: tokens.palette["primary-200"],
    boxShadow: `0 0 12px ${tokens.palette["primary-200"]}8C`,
  },
  fillWhite: {
    borderRadius: 2,
    backgroundColor: tokens.palette["common-white"],
    boxShadow: `0 0 10px ${tokens.palette["common-white"]}99`,
  },
  count: { minWidth: 56, flexDirection: "row", justifyContent: "flex-end", alignItems: "center" },
});
