import { tokens } from "@team2/shared";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { MISSION_EASE, MissionShell, useMissionStage } from "@/features/mission/MissionShell";
import { MissionGuide } from "@/features/mission/missions/MissionHud";
import { useSounds } from "@/features/mission/missions/useSounds";
import { useWatchedTime } from "@/features/mission/useWatchedTime";

const BOWL = require("../../../assets/missions/singing-bowl.webp");
const BOWL_RATIO = 641 / 691;
// 핸드오프의 합성음을 8초로 미리 만든 파일. 5초부터 줄어 8초에 사라진다
const SOUNDS = { bowl: require("../../../assets/missions/sounds/bowl.m4a") };
// 다시 치면 앞소리를 짧게 줄이는 동안 새 소리가 겹친다
const VOICES = { bowl: 2 };

/** 화면을 본 시간이 이만큼 되면 미션을 마친다. 소리 길이와 같다 */
const COMPLETE_MS = 8000;
/** 검은 원이 다 퍼지는 시간 */
const REVEAL_MS = 6000;
const BOWL_DELAY_MS = 800;
const BOWL_FADE_MS = 1200;
const GUIDE_DELAY_MS = 1200;

/** 싱잉볼 (핸드오프 singing.html): 흰 화면이 가운데부터 어두워지고, 누를 때마다 싱잉볼이 처음부터 다시 울린다 */
export default function SingingScreen() {
  return (
    <MissionShell type="singing">
      <Singing />
    </MissionShell>
  );
}

function Singing() {
  const { done, complete } = useMissionStage();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const sounds = useSounds(SOUNDS, VOICES);
  const [guided, setGuided] = useState(false);

  const spread = useSharedValue(reduceMotion ? 1 : 0.01);
  const darkness = useSharedValue(0);
  const scene = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      darkness.value = withTiming(1, { duration: REVEAL_MS, easing: Easing.linear });
    } else {
      darkness.value = withTiming(1, { duration: 200, easing: MISSION_EASE });
      spread.value = withTiming(1, { duration: REVEAL_MS, easing: MISSION_EASE });
    }
    scene.value = withDelay(
      BOWL_DELAY_MS,
      withTiming(1, {
        duration: BOWL_FADE_MS,
        easing: reduceMotion ? Easing.linear : MISSION_EASE,
      }),
    );
    sounds.play("bowl");
    const guide = setTimeout(() => setGuided(true), GUIDE_DELAY_MS);
    return () => clearTimeout(guide);
  }, [reduceMotion, sounds, darkness, spread, scene]);

  useWatchedTime(!done, (elapsed) => {
    if (elapsed >= COMPLETE_MS) complete();
  });

  const strike = () => {
    if (!done) sounds.restart("bowl");
  };

  const circle = Math.max(width, height) * 2;
  const darknessStyle = useAnimatedStyle(() => ({
    opacity: darkness.value,
    transform: [{ scale: spread.value }],
  }));
  const sceneStyle = useAnimatedStyle(() => ({ opacity: scene.value }));
  // 핸드오프 .scene: 가로 min(72%, 420), 세로는 화면 - 80 안에 맞춘다
  const bowlWidth = Math.min(width * 0.72, 420, (height - 80) * BOWL_RATIO);

  return (
    <Pressable style={styles.root} onPress={strike} accessibilityLabel="싱잉볼 울리기">
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Animated.View
          style={[
            styles.darkness,
            {
              width: circle,
              height: circle,
              left: (width - circle) / 2,
              top: (height - circle) / 2,
            },
            darknessStyle,
          ]}
        />
      </View>
      <View style={styles.center} pointerEvents="none">
        <Animated.View style={sceneStyle}>
          <Image source={BOWL} style={{ width: bowlWidth, aspectRatio: BOWL_RATIO }} />
        </Animated.View>
      </View>
      <MissionGuide
        text="화면을 가볍게 누르면, 싱잉볼이 한 번 더 울려요."
        visible={guided && !done}
        fadeMs={1000}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["common-white"] },
  darkness: {
    position: "absolute",
    borderRadius: 9999,
    // 시안 radial-gradient(circle closest-side, #000 72%, transparent 100%)
    experimental_backgroundImage: `radial-gradient(circle closest-side, ${tokens.palette["common-black"]} 72%, ${tokens.palette["common-black"]}00 100%)`,
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
});
