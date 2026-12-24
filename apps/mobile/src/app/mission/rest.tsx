import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Mask,
  RadialGradient,
  Rect,
  vec,
} from "@shopify/react-native-skia";
import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  FadeOutUp,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  MISSION_EASE,
  MISSION_EASE_IN_OUT,
  MissionShell,
  useMissionStage,
} from "@/features/mission/MissionShell";
import { useWatchedTime } from "@/features/mission/useWatchedTime";

const SECONDS = 10;
/** 안내 문구를 보여주는 시간 */
const INTRO_MS = 1400;
/** 원이 한 번 커졌다 작아지는 시간 */
const BREATH_MS = 5000;
/** 오브가 80% ↔ 100%로 오간다 */
const SMALL = 0.8;

// 원본 rest.html의 색. 디자인 토큰에 없는 그라데이션 값이라 그대로 쓴다
const BACKGROUND = ["#7963FF", "#F4F1FF"];
const ORB = ["#8352FF", "#F0E9FF"];
// 시안 360x800 안에서 기울어진 타원 그라데이션 (반지름 10인 원을 이 행렬로 늘린다)
const GRADIENT = { a: -13.75, b: 73.9, c: -33.255, d: -6.1875, e: 317.5, f: 61 };

/** 10초 쉬기 (핸드오프 rest.html): 안내 문구 뒤 10부터 0까지 세는 동안 원이 두 번 커졌다 작아진다 */
export default function RestScreen() {
  return (
    <MissionShell type="rest">
      <Rest />
    </MissionShell>
  );
}

function Rest() {
  const { done, complete } = useMissionStage();
  const window = useWindowDimensions();
  // Android는 창 높이에서 시스템 바를 뺀 값을 줄 수 있어, 실제로 채운 크기를 잰다
  const [{ width, height }, setSize] = useState({ width: window.width, height: window.height });
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState<number | null>(null);
  const breath = useSharedValue(reduceMotion ? 1 : SMALL);
  const shown = useSharedValue(0);
  const counting = count !== null;

  useEffect(() => {
    if (counting) shown.value = withTiming(1, { duration: 850, easing: MISSION_EASE });
  }, [counting, shown]);

  useWatchedTime(!done, (elapsed) => {
    const watched = elapsed - INTRO_MS;
    if (watched < 0) return;
    const left = Math.max(0, SECONDS - Math.floor(watched / 1000));
    setCount(left);
    if (!reduceMotion) {
      // 센 시간에서 크기를 구해, 다른 앱에 다녀오면 원도 멈췄던 자리에서 이어진다
      const phase = Math.min(watched, SECONDS * 1000) / BREATH_MS;
      const size = SMALL + (1 - SMALL) * (0.5 - 0.5 * Math.cos(phase * 2 * Math.PI));
      breath.value = withTiming(size, { duration: 120, easing: Easing.linear });
    }
    if (left === 0) complete();
  });

  const orb = Math.max(180, Math.min(width * 0.7778, height * 0.37, 300));
  const center = vec(width / 2, height / 2);
  const orbTransform = useDerivedValue(() => [{ scale: breath.value }]);

  return (
    <View style={styles.root} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Rect x={0} y={0} width={width} height={height}>
          <RadialGradient
            c={vec(0, 0)}
            r={10}
            colors={BACKGROUND}
            // 화면 크기에 맞춰 시안 비율로 늘린다 (행 우선 4x4 행렬)
            transform={[
              { scaleX: width / 360 },
              { scaleY: height / 800 },
              {
                matrix: [
                  GRADIENT.a,
                  GRADIENT.c,
                  0,
                  GRADIENT.e,
                  GRADIENT.b,
                  GRADIENT.d,
                  0,
                  GRADIENT.f,
                  0,
                  0,
                  1,
                  0,
                  0,
                  0,
                  0,
                  1,
                ],
              },
            ]}
          />
        </Rect>
        <Group origin={center} transform={orbTransform} opacity={shown}>
          <Mask
            mask={
              <Circle c={center} r={orb / 2}>
                <RadialGradient
                  c={center}
                  r={orb / 2}
                  colors={["#000000FF", "#000000FF", "#0000009E", "#00000000"]}
                  positions={[0, 0.72, 0.87, 1]}
                />
              </Circle>
            }
          >
            <Circle c={center} r={orb / 2}>
              <LinearGradient
                start={vec(center.x - orb * 0.189, center.y - orb * 0.479)}
                end={vec(center.x + orb * 0.206, center.y + orb * 0.523)}
                colors={ORB}
              />
            </Circle>
          </Mask>
        </Group>
      </Canvas>

      {counting ? (
        <View style={styles.center} pointerEvents="none">
          <Animated.View
            key={count}
            entering={
              reduceMotion
                ? undefined
                : FadeInDown.duration(420)
                    .easing(MISSION_EASE_IN_OUT)
                    .withInitialValues({ opacity: 0, transform: [{ translateY: 3 }] })
            }
            exiting={reduceMotion ? undefined : FadeOutUp.duration(360)}
            style={styles.count}
          >
            <Text variant="head1_b_44" color="gray-50" align="center">
              {String(count)}
            </Text>
          </Animated.View>
        </View>
      ) : (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(520)}
          style={[styles.intro, { top: height * 0.3356 - 39 }]}
        >
          <Text variant="title1_b_28" color="white-alpha-900" align="center">
            {"휴대폰을 내려놓고\n10초만 쉬어 가세요"}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["primary-50"] },
  center: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  count: { position: "absolute" },
  intro: { position: "absolute", left: 0, right: 0 },
});
