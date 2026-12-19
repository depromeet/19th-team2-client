import AsyncStorage from "@react-native-async-storage/async-storage";
import { Canvas, Picture, useImage } from "@shopify/react-native-skia";
import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { MISSION_EASE, MissionShell, useMissionStage } from "@/features/mission/MissionShell";
import {
  CAT_COATS,
  type CatCoat,
  CatGame,
  type CatPhase,
} from "@/features/mission/missions/catGame";
import { MissionDim, MissionGuide } from "@/features/mission/missions/MissionHud";
import { useFrameLoop, vibrate } from "@/features/mission/missions/skia";
import { useSounds } from "@/features/mission/missions/useSounds";

const IMAGES = {
  bg: require("../../../assets/missions/cat-bg.jpg"),
  hand: require("../../../assets/missions/cat-hand.webp"),
  handShadow: require("../../../assets/missions/cat-handsh.webp"),
};
const COAT_IMAGES: Record<CatCoat, number> = {
  black: require("../../../assets/missions/cat-cat-black.webp"),
  cheese: require("../../../assets/missions/cat-cat-cheese.webp"),
  gray: require("../../../assets/missions/cat-cat-gray.webp"),
  calico: require("../../../assets/missions/cat-cat-calico.webp"),
  mack: require("../../../assets/missions/cat-cat-mack.webp"),
};
const SOUNDS = {
  blip: require("../../../assets/missions/sounds/cat-blip.m4a"),
  hiss: require("../../../assets/missions/sounds/cat-hiss.m4a"),
  purr: require("../../../assets/missions/sounds/cat-purr.wav"),
  growl: require("../../../assets/missions/sounds/cat-growl.wav"),
};
const VOICES = { blip: 3 };
/** 원본 master .9 × 반복 소리 파일을 최대 음량으로 맞추며 키운 만큼(약 1/0.6)을 되돌린다 */
const LOOP_GAIN = 0.9 * 0.6;
const BEST_KEY = "pauz.mission.cat-best";
/** 냥펀치를 맞고 실패 화면이 뜬 뒤 완료 영역이 올라오기까지 */
const DEAD_TO_END_MS = 2000;

type Heart = { id: number; x: number; y: number; dx: number; purr: boolean; born: number };
/** 하트가 떠올라 사라지는 시간 (원본 1초) */
const HEART_MS = 1000;

/** 고양이 쓰다듬기 (핸드오프 cat.html): 등을 쓰다듬어 점수를 모으고, 귀가 젖혀질 때 계속 만지면 냥펀치를 맞는다 */
export default function CatScreen() {
  return (
    <MissionShell>
      <Cat />
    </MissionShell>
  );
}

function Cat() {
  const { started, complete, navHeight } = useMissionStage();
  const [coat] = useState<CatCoat>(
    () => CAT_COATS[Math.floor(Math.random() * CAT_COATS.length)] ?? "black",
  );
  const bg = useImage(IMAGES.bg);
  const cat = useImage(COAT_IMAGES[coat]);
  const hand = useImage(IMAGES.hand);
  const handShadow = useImage(IMAGES.handShadow);
  const sounds = useSounds(SOUNDS, VOICES);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [game, setGame] = useState<CatGame | null>(null);
  const [phase, setPhase] = useState<CatPhase>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [hearts, setHearts] = useState<Heart[]>([]);
  const volume = useRef({ purr: 0, growl: 0 });

  useEffect(() => {
    AsyncStorage.getItem(BEST_KEY)
      .then((v) => setBest(Number(v) || 0))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!bg || !cat || !hand || !handShadow || !size) return;
    const next = new CatGame({ bg, cat, hand, handShadow }, coat, {
      onScore: (n, x, y) => {
        setScore(n);
        const born = Date.now();
        // 다 떠오른 하트는 다음 하트를 올릴 때 치운다
        setHearts((list) => [
          ...list.filter((h) => born - h.born < HEART_MS + 100),
          { id: n, x, y, dx: Math.random() * 60 - 30, purr: n % 4 === 0, born },
        ]);
        sounds.play("blip");
      },
      onPhase: setPhase,
      onAttack: () => {
        sounds.play("hiss");
        vibrate([0, 30, 40, 90]);
      },
      onVolume: (purr, growl) => {
        // 매 프레임 네이티브를 부르지 않도록 바뀐 만큼만 넘긴다
        const v = volume.current;
        if (Math.abs(v.purr - purr) > 0.03 || (purr < 0.01 && v.purr >= 0.01)) {
          v.purr = purr;
          sounds.setLoop("purr", purr * LOOP_GAIN);
        }
        if (v.growl !== growl) {
          v.growl = growl;
          sounds.setLoop("growl", growl * LOOP_GAIN);
        }
      },
    });
    next.layout(size.width, size.height);
    setGame(next);
  }, [bg, cat, hand, handShadow, size, coat, sounds]);

  const dead = phase === "dead";
  useEffect(() => {
    if (!dead || !game) return;
    sounds.setLoop("purr", 0);
    sounds.setLoop("growl", 0);
    const final = game.score;
    setBest((b) => Math.max(b, final));
    AsyncStorage.getItem(BEST_KEY)
      .then((v) => {
        if (final > (Number(v) || 0)) return AsyncStorage.setItem(BEST_KEY, String(final));
      })
      .catch(() => {});
    const timer = setTimeout(complete, DEAD_TO_END_MS);
    return () => clearTimeout(timer);
  }, [dead, game, sounds, complete]);

  const { picture } = useFrameLoop(game ? (canvas, now, dt) => game.frame(canvas, now, dt) : null);

  const bubble = game ? game.toScreen(700, 470) : null;
  const warn = phase === "warn" || phase === "angry";

  return (
    <View
      style={styles.root}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize({ width, height });
      }}
      onStartShouldSetResponder={() => started && !!game && !dead}
      onMoveShouldSetResponder={() => started && !!game && !dead}
      onResponderGrant={(e) => game?.pointerDown(e.nativeEvent.pageX, e.nativeEvent.pageY)}
      onResponderMove={(e) => game?.pointerMove(e.nativeEvent.pageX, e.nativeEvent.pageY)}
      onResponderRelease={() => game?.pointerUp()}
      onResponderTerminate={() => game?.pointerUp()}
    >
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Picture picture={picture} />
      </Canvas>

      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {hearts.map((h) => (
          <FloatingHeart key={h.id} heart={h} />
        ))}
        {bubble ? (
          <Bubble visible={warn} angry={phase === "angry"} x={bubble.x} y={bubble.y} />
        ) : null}
      </View>

      <Score score={score} top={navHeight + tokens.spacing[24]} />
      <MissionGuide
        text="등을 쓰다듬다가, 귀가 뒤로 젖혀지면 멈춰 주세요"
        visible={phase === "ready" || phase === "calm" || phase === "warn"}
      />
      {dead ? <Dead score={score} best={Math.max(best, score)} /> : null}
      {!game ? (
        <View style={styles.loading} pointerEvents="none">
          <Text variant="body2_r_16" color="gray-200">
            고양이 불러오는 중…
          </Text>
        </View>
      ) : null}
      <MissionDim tone="full" />
    </View>
  );
}

/** 가운데 위 "n 쓰담". 오를 때마다 살짝 커졌다 돌아온다 */
function Score({ score, top }: { score: number; top: number }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (score === 0) return;
    scale.value = withSequence(
      withTiming(1.2, { duration: 125 }),
      withTiming(1, { duration: 125 }),
    );
  }, [score, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <View pointerEvents="none" style={[styles.score, { top }]}>
      <Animated.View style={style}>
        <Text variant="head1_b_44" color="gray-50">
          {String(score)}
        </Text>
      </Animated.View>
      <Text variant="body1_m_16" color="gray-50">
        쓰담
      </Text>
    </View>
  );
}

/** 1점마다 손 위로 떠오르는 ♥, 4점마다 "골골골" (원본 .ht @keyframes up 1초) */
function FloatingHeart({ heart }: { heart: Heart }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: HEART_MS, easing: Easing.out(Easing.quad) });
  }, [t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.15 ? t.value / 0.15 : 1 - (t.value - 0.15) / 0.85,
    transform: [
      { translateX: heart.dx * t.value },
      { translateY: -80 * t.value },
      { scale: 0.6 + 0.5 * t.value },
    ],
  }));
  return (
    <View style={[styles.heartAnchor, { left: heart.x, top: heart.y }]}>
      <Animated.View style={[heart.purr ? styles.purr : null, style]}>
        {heart.purr ? (
          <Text variant="body1_m_14" color="gray-900">
            골골골
          </Text>
        ) : (
          <Text variant="title2_b_24" color="primary-200">
            ♥
          </Text>
        )}
      </Animated.View>
    </View>
  );
}

/** 귀 옆 말풍선: 경고 "…?", 화남 "으르렁…" */
function Bubble({
  visible,
  angry,
  x,
  y,
}: {
  visible: boolean;
  angry: boolean;
  x: number;
  y: number;
}) {
  const opacity = useSharedValue(0);
  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, { duration: 120 });
  }, [visible, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View style={[styles.bubbleAnchor, { left: x, top: y }, style]}>
      <View style={[styles.bubble, angry && styles.bubbleAngry]}>
        <Text variant="body1_m_14" color={angry ? "gray-50" : "gray-900"}>
          {angry ? "으르렁…" : "…?"}
        </Text>
      </View>
    </Animated.View>
  );
}

/** 냥펀치를 맞은 뒤 실패 화면 (원본 #dead) */
function Dead({ score, best }: { score: number; best: number }) {
  const rise = (delay: number, duration: number) =>
    FadeInDown.delay(delay)
      .duration(duration)
      .easing(MISSION_EASE)
      .withInitialValues({
        opacity: 0,
        transform: [{ translateY: 14 }],
      });
  return (
    <Animated.View entering={FadeIn.duration(800)} style={styles.dead} pointerEvents="none">
      <Animated.View entering={rise(150, 900)} style={styles.deadMsg}>
        <Text variant="body2_r_16" color="white-alpha-900" align="center">
          냥펀치를 맞았어요..
        </Text>
      </Animated.View>
      <Animated.View entering={rise(300, 1100)}>
        <Text variant="head1_b_44" color="gray-50" align="center">
          the end
        </Text>
      </Animated.View>
      <Animated.View entering={rise(550, 1000)} style={styles.deadStats}>
        <Text variant="body2_r_14" color="white-alpha-700" align="center">
          {`쓰담 ${score}  ·  최고 기록 ${best}`}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["gray-1000"],
  },
  score: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "baseline",
    gap: 6,
  },
  heartAnchor: { position: "absolute", width: 0, height: 0, alignItems: "center" },
  purr: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: tokens.palette["common-white"],
    boxShadow: "0 2px 10px rgba(0,0,0,0.22)",
  },
  bubbleAnchor: { position: "absolute", width: 0, height: 0, justifyContent: "flex-end" },
  bubble: {
    position: "absolute",
    bottom: 0,
    left: 0,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 4,
    backgroundColor: tokens.palette["common-white"],
    boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
  },
  bubbleAngry: { backgroundColor: tokens.palette["red-500"] },
  dead: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.spacing[24],
    paddingBottom: "22%",
    backgroundColor: "rgba(0,0,0,0.74)",
  },
  deadMsg: { marginBottom: tokens.spacing[4] },
  deadStats: { marginTop: 18 },
});
