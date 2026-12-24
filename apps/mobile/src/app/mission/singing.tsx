import { tokens } from "@team2/shared";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useState } from "react";
import { AppState, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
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

const VIDEO = require("../../../assets/missions/singing-bowl.mp4");
const SOUNDS = { bowl: require("../../../assets/missions/sounds/bowl.m4a") };
// 다시 울려도 앞선 여운이 뚝 끊기지 않게 두 개를 번갈아 튼다
const VOICES = { bowl: 2 };

/** 화면을 본 시간이 이만큼 되면 미션을 마친다 (원본 COMPLETE_MS) */
const COMPLETE_MS = 15_000;
/** 검은 원이 다 퍼지는 시간 */
const REVEAL_MS = 6000;
/** 영상·안내 문구는 3초 뒤에 2초 동안 나타난다 */
const VIDEO_DELAY_MS = 3000;
const VIDEO_FADE_MS = 2000;

/** 싱잉볼 (핸드오프 싱잉볼/singing.html): 흰 화면이 가운데부터 어두워지고, 누를 때마다 싱잉볼이 울린다 */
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
  const [revealed, setRevealed] = useState(false);
  const player = useVideoPlayer(VIDEO, (p) => {
    p.muted = true;
    p.loop = false;
  });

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
      VIDEO_DELAY_MS,
      withTiming(1, {
        duration: VIDEO_FADE_MS,
        easing: reduceMotion ? Easing.linear : MISSION_EASE,
      }),
    );
    sounds.play("bowl");
    const video = setTimeout(() => {
      setRevealed(true);
      player.play();
    }, VIDEO_DELAY_MS);
    return () => clearTimeout(video);
  }, [reduceMotion, sounds, player, darkness, spread, scene]);

  useWatchedTime(!done, (elapsed) => {
    if (elapsed >= COMPLETE_MS) complete();
  });

  // 다른 앱에 다녀오면 멈춘 영상을 이어 튼다
  useEffect(() => {
    if (!revealed || done) return;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" && player.currentTime < player.duration - 0.1) player.play();
    });
    return () => subscription.remove();
  }, [revealed, done, player]);

  const strike = () => {
    if (done) return;
    sounds.play("bowl");
    if (revealed && !player.playing && player.currentTime < player.duration - 0.1) player.play();
  };

  const circle = Math.max(width, height) * 2;
  const darknessStyle = useAnimatedStyle(() => ({
    opacity: darkness.value,
    transform: [{ scale: spread.value }],
  }));
  // Android는 투명도 0인 뷰를 아예 그리지 않아 영상 표면이 붙지 않는다. 눈에 안 띄는 0.01에서 시작한다
  const sceneStyle = useAnimatedStyle(() => ({ opacity: Math.max(0.01, scene.value) }));
  // 시안 .scene: 가로는 화면 - 40, 세로는 화면 - 80 안에 맞춘다 (정사각형 영상)
  const side = Math.min(width - 40, height - 80);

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
        <Animated.View style={[{ width: side, height: side }, styles.scene, sceneStyle]}>
          <VideoView
            player={player}
            style={StyleSheet.absoluteFill}
            contentFit="contain"
            nativeControls={false}
            allowsPictureInPicture={false}
            // Android 기본 SurfaceView는 부모의 투명도 애니메이션을 따르지 않아 영상이 안 보인다
            surfaceType="textureView"
            useExoShutter={false}
          />
        </Animated.View>
      </View>
      <MissionGuide
        text="화면을 가볍게 누르면, 싱잉볼이 한 번 더 울려요."
        visible={revealed && !done}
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
    margin: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  scene: { backgroundColor: tokens.palette["common-black"] },
});
