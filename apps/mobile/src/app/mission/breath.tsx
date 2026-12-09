import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { PageDots } from "@/components/PageDots";
import { finishMission, MissionShell, useIsPreview } from "@/features/mission/MissionShell";

const breathImage = require("../../../assets/images/characters/breath.png");
const CYCLES = 3;
const PHASES = [
  { label: "들이쉬기", scale: 1.15 },
  { label: "참기", scale: 1.15 },
  { label: "내쉬기", scale: 0.85 },
] as const;
const PHASE_SECONDS = 4;

/** 3.3.3 숨 쉬기: 원 애니메이션에 맞춰 4초 들이쉬고·참고·내쉬기를 3번 */
export default function BreathScreen() {
  const preview = useIsPreview();
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState(0);
  const [count, setCount] = useState(PHASE_SECONDS);
  const scale = useRef(new Animated.Value(0.85)).current;
  const current = PHASES[phase] ?? PHASES[0];

  useEffect(() => {
    Animated.timing(scale, {
      toValue: current.scale,
      duration: PHASE_SECONDS * 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [current, scale]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (count > 1) return setCount(count - 1);
      setCount(PHASE_SECONDS);
      if (phase < PHASES.length - 1) return setPhase(phase + 1);
      setPhase(0);
      if (cycle + 1 >= CYCLES) finishMission("breath", preview);
      else setCycle(cycle + 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [count, phase, cycle, preview]);

  return (
    <MissionShell
      title="숨 쉬기"
      right={
        <Text variant="body1_m_14" color="fg-neutral-tertiary">
          {`${cycle + 1} / ${CYCLES}회`}
        </Text>
      }
    >
      <View style={styles.center}>
        <Animated.View style={[styles.circle, { transform: [{ scale }] }]}>
          <Image source={breathImage} style={styles.image} contentFit="contain" />
          <Text variant="title3_b_20">{current.label}</Text>
          <Text variant="head2_b_36">{String(count)}</Text>
          <PageDots count={PHASES.length} index={phase} />
        </Animated.View>
        <Text variant="body2_r_14" color="fg-neutral-tertiary">
          화면을 보며 천천히 따라 해 주세요
        </Text>
      </View>
    </MissionShell>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: tokens.spacing[40] },
  circle: {
    width: 260,
    height: 260,
    borderRadius: tokens.radius.pill,
    borderWidth: tokens.stroke[1],
    borderColor: tokens.color["border-neutral-tertiary"],
    backgroundColor: tokens.color["bg-surface-primary"],
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing[4],
  },
  image: { width: 110, height: 110 },
});
