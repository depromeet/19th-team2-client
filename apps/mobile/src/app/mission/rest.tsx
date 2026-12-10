import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { numberEnter, numberExit } from "@/features/mission/countTransition";
import { MISSION_EASE, MISSION_EASE_IN_OUT, MissionShell } from "@/features/mission/MissionShell";

const SECONDS = 10;
const INTRO_MS = 1400;
const ORB_MAX = 300;

const enter = numberEnter({
  distance: 3,
  duration: 420,
  easing: MISSION_EASE_IN_OUT,
  scale: 0.995,
});
const exit = numberExit({ distance: 3, duration: 360, easing: MISSION_EASE_IN_OUT, scale: 0.995 });

type Phase = "intro" | "counting" | "complete";

/** 10초 쉬기: 안내 문구 → 숨 쉬는 원 안에서 10초 카운트다운 → 그만하기 */
export default function RestScreen() {
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("intro");
  const [left, setLeft] = useState(SECONDS);

  useEffect(() => {
    const timer = setTimeout(() => setPhase("counting"), reduceMotion ? 250 : INTRO_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    if (phase !== "counting") return;
    if (left <= 0) {
      setPhase("complete");
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, left]);

  // 안내 문구는 위로 살짝 빠지고, 원은 조금 늦게 천천히 나타난다
  const started = useSharedValue(0);
  const breath = useSharedValue(0);
  useEffect(() => {
    if (phase === "intro") return;
    started.value = withDelay(180, withTiming(1, { duration: 900, easing: MISSION_EASE }));
  }, [phase, started]);
  useEffect(() => {
    if (phase === "complete" || reduceMotion) {
      cancelAnimation(breath);
      return;
    }
    breath.value = withRepeat(
      withTiming(1, { duration: 2100, easing: MISSION_EASE_IN_OUT }),
      -1,
      true,
    );
  }, [phase, reduceMotion, breath]);

  const introOut = useSharedValue(0);
  useEffect(() => {
    if (phase !== "intro") introOut.value = withTiming(1, { duration: 520, easing: MISSION_EASE });
  }, [phase, introOut]);

  const introStyle = useAnimatedStyle(() => ({
    opacity: 1 - introOut.value,
    transform: reduceMotion
      ? []
      : [{ translateY: -8 * introOut.value }, { scale: 1 - 0.02 * introOut.value }],
  }));
  const orbStyle = useAnimatedStyle(() => ({
    opacity: started.value * (0.98 + 0.02 * breath.value),
    transform: [
      { scale: (reduceMotion ? 1 : 0.96 + 0.04 * started.value) * (1 + 0.03 * breath.value) },
    ],
  }));

  const orbSize = Math.min(width * 0.78, ORB_MAX);

  return (
    <MissionShell
      background={<View style={styles.background} />}
      complete={phase === "complete"}
      tone="neutral"
    >
      <View style={styles.center}>
        <Animated.View
          style={[styles.intro, introStyle]}
          accessibilityElementsHidden={phase !== "intro"}
        >
          <Text variant="title1_b_28" color="fg-inverse-primary" align="center">
            {"휴대폰을 내려놓고\n10초만 쉬어 가세요"}
          </Text>
        </Animated.View>

        <View style={{ width: orbSize, height: orbSize }}>
          <Animated.View style={[styles.orb, orbStyle]} />
          {phase === "intro" ? null : (
            <View style={styles.count} accessibilityLiveRegion="polite">
              <Animated.View key={left} entering={enter} exiting={exit} style={styles.number}>
                <Text variant="head1_b_44" color="fg-inverse-primary">
                  {String(left)}
                </Text>
              </Animated.View>
            </View>
          )}
        </View>
      </View>
    </MissionShell>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    experimental_backgroundImage: `radial-gradient(ellipse 95% 89% at 88% 8%, ${tokens.palette["primary-500"]} 0%, ${tokens.palette["primary-50"]} 100%)`,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  intro: { position: "absolute", top: tokens.spacing[64], left: 0, right: 0 },
  orb: {
    ...StyleSheet.absoluteFill,
    borderRadius: tokens.radius.pill,
    experimental_backgroundImage: `linear-gradient(169deg, ${tokens.palette["primary-500"]} 0%, ${tokens.palette["primary-500"]} 47%, ${tokens.palette["secondary-200"]} 100%)`,
  },
  count: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  number: { position: "absolute" },
});
