import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { type ComponentRef, useEffect, useMemo, useRef, useState } from "react";
import {
  Keyboard,
  Platform,
  Pressable,
  Text as RNText,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { isComposingToward } from "@/features/mission/hangul";
import { MISSION_EASE, MissionShell } from "@/features/mission/MissionShell";
import { typingQuotes } from "@/features/mock/data";

const AUTO_START_MS = 1500;
const DISSOLVE_MS = 200;
const DISSOLVE_GAP_MS = 40;
const LONG_QUOTE_LINES = 6;
/** 오늘의 낭비 줄 높이 (MissionShell topBar) */
const TOP_BAR = 56;
/** 시안: 안전 영역 위쪽에서 180px 아래에 문장이 시작한다 */
const STAGE_TOP = 180 - TOP_BAR;
/** 키보드 위로 남길 여백, 올려도 오늘의 낭비 줄을 덮지 않게 하는 한도 */
const KEYBOARD_GAP = tokens.spacing[16];
const MAX_LIFT = STAGE_TOP - tokens.spacing[16];

type Phase = "intro" | "typing" | "complete";
type LetterState = "pending" | "entered" | "wrong";

// 띄어쓰기·줄바꿈은 화면 배치일 뿐이라 입력 비교에서 뺀다
const normalize = (text: string) => text.normalize("NFC").replace(/\s/g, "");

/** 문장 따라 쓰기: 안내 문구 → 흐린 문장 위에 따라 입력 → 다 맞으면 그만하기 */
export default function TypingScreen() {
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const [quote] = useState(
    () => typingQuotes[Math.floor(Math.random() * typingQuotes.length)] ?? typingQuotes[0],
  );
  const lines = quote?.lines ?? [];
  const target = normalize(lines.join(""));
  // 줄마다 글자와, 띄어쓰기를 뺀 입력 기준 위치
  const slots = useMemo(() => {
    let position = 0;
    return lines.map((line) =>
      [...line].map((char) => ({ char, index: /\s/.test(char) ? null : position++ })),
    );
  }, [lines]);

  const [phase, setPhase] = useState<Phase>("intro");
  const [raw, setRaw] = useState("");
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const value = normalize(raw);

  const stateOf = (index: number): LetterState => {
    const typed = value[index];
    if (typed === undefined) return "pending";
    if (typed === target[index]) return "entered";
    // 마지막 글자는 한글을 조합하는 중일 수 있어 목표 글자로 가는 길이면 아직 틀렸다고 하지 않는다
    const composing =
      index === value.length - 1 &&
      isComposingToward(typed, target[index] ?? "", target[index + 1] ?? "");
    return composing ? "entered" : "wrong";
  };
  const hasWrong = [...value].some((_, i) => stateOf(i) === "wrong");
  const overflow = value.slice(target.length);

  useEffect(() => {
    if (phase !== "intro") return;
    const timer = setTimeout(() => setPhase("typing"), AUTO_START_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "typing") return;
    // 문장이 나타난 뒤에 키보드를 올린다
    const timer = setTimeout(() => inputRef.current?.focus(), DISSOLVE_MS + DISSOLVE_GAP_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "typing" && target && value === target) {
      setPhase("complete");
      Keyboard.dismiss();
    }
  }, [phase, value, target]);

  // 안내 문구가 아래로 빠지고 40ms 뒤 문장이 위에서 내려온다
  const switched = useSharedValue(0);
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (phase === "intro") return;
    switched.value = withTiming(1, {
      duration: DISSOLVE_MS * 2 + DISSOLVE_GAP_MS,
      easing: MISSION_EASE,
    });
    if (phase === "complete" && !reduceMotion) {
      pulse.value = withDelay(
        100,
        withSequence(
          withTiming(0.95, { duration: 400, easing: MISSION_EASE }),
          withTiming(1, { duration: 400, easing: MISSION_EASE }),
        ),
      );
    }
  }, [phase, reduceMotion, switched, pulse]);

  const introStyle = useAnimatedStyle(() => {
    const out = Math.min(1, switched.value * 2.2);
    return {
      opacity: 1 - out,
      transform: [{ translateY: reduceMotion ? 0 : 50 * out }],
    };
  });
  const exerciseStyle = useAnimatedStyle(() => {
    const k = Math.max(0, switched.value * 2.2 - 1.2);
    const into = Math.min(1, k);
    return {
      opacity: into,
      transform: [{ translateY: reduceMotion ? 0 : -50 * (1 - into) }, { scale: pulse.value }],
    };
  });

  // 긴 문장은 아래쪽 줄·저자·오류 문구가 키보드에 가릴 수 있어, 가리는 만큼만 문장을 올린다
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null);
  const [contentHeight, setContentHeight] = useState(0);
  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const show = Keyboard.addListener(showEvent, (e) => setKeyboardTop(e.endCoordinates.screenY));
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardTop(null));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const contentBottom = insets.top + TOP_BAR + STAGE_TOP + contentHeight;
  const lift =
    keyboardTop === null
      ? 0
      : Math.min(MAX_LIFT, Math.max(0, contentBottom + KEYBOARD_GAP - keyboardTop));
  const lifted = useSharedValue(0);
  useEffect(() => {
    lifted.value = withTiming(lift, { duration: 250, easing: MISSION_EASE });
  }, [lift, lifted]);
  const stageStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -lifted.value }] }));

  const long = lines.length >= LONG_QUOTE_LINES;

  return (
    <MissionShell
      background={
        <View style={styles.background}>
          <View style={[StyleSheet.absoluteFill, styles.vignette]} />
          <View style={[StyleSheet.absoluteFill, styles.glow]} />
        </View>
      }
      complete={phase === "complete"}
    >
      <Animated.View style={[styles.stage, stageStyle]}>
        <Animated.View
          style={[styles.layer, introStyle]}
          pointerEvents={phase === "intro" ? "auto" : "none"}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="문장 따라 쓰기 시작"
            onPress={() => setPhase("typing")}
          >
            {/* 시안의 overlay 블렌드: 흰 글자가 뒤 배경색을 띠게 한다 */}
            <View style={styles.overlay}>
              <Text variant="title1_b_28" color="fg-inverse-primary" align="center">
                {"화면에 뜨는 문장을\n따라 입력해주세요"}
              </Text>
            </View>
          </Pressable>
        </Animated.View>

        <Animated.View
          style={[styles.layer, exerciseStyle]}
          pointerEvents={phase === "typing" ? "auto" : "none"}
          accessibilityElementsHidden={phase === "intro"}
        >
          <View
            style={styles.content}
            onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
          >
            <View style={styles.writing}>
              {slots.map((row, rowIndex) => (
                <Text
                  // biome-ignore lint/suspicious/noArrayIndexKey: 문장 줄은 순서가 바뀌지 않는다
                  key={rowIndex}
                  variant={long ? "title1_b_28" : "head2_b_36"}
                  color="fg-inverse-disabled"
                  align="center"
                >
                  {row.map(({ char, index }, charIndex) => {
                    if (index === null) return char;
                    const state = stateOf(index);
                    return (
                      // biome-ignore lint/suspicious/noArrayIndexKey: 한 줄 안 글자 위치가 곧 정체성이다
                      <RNText key={charIndex} style={letterStyles[state]}>
                        {state === "pending" ? char : value[index]}
                      </RNText>
                    );
                  })}
                </Text>
              ))}
              {overflow ? (
                <Text
                  variant={long ? "title1_b_28" : "head2_b_36"}
                  color="fg-warning-primary"
                  align="center"
                >
                  <RNText style={letterStyles.wrong}>{overflow}</RNText>
                </Text>
              ) : null}
              {/* 보이지 않는 입력칸을 문장 위에 겹쳐서, 문장을 누르면 키보드가 올라온다 */}
              <TextInput
                ref={inputRef}
                style={styles.input}
                onChangeText={setRaw}
                editable={phase === "typing"}
                autoCorrect={false}
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                caretHidden
                contextMenuHidden
                returnKeyType="done"
                accessibilityLabel={`${lines.join(" ")}. 띄어쓰기와 줄바꿈은 자동으로 처리돼요. 문장부호를 포함해 그대로 입력하세요.`}
              />
            </View>
            {quote?.author ? (
              <View style={[styles.author, styles.overlay]}>
                <Text variant="body1_m_14" color="fg-inverse-primary" align="center">
                  {quote.author}
                </Text>
              </View>
            ) : null}
            <View style={styles.feedback} accessibilityLiveRegion="polite">
              {hasWrong ? (
                <Text variant="body2_r_14" color="fg-warning-primary" align="center">
                  문장과 다른 글자가 있어요. 다시 확인해주세요.
                </Text>
              ) : null}
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </MissionShell>
  );
}

const letterStyles = StyleSheet.create({
  pending: {},
  entered: { color: tokens.color["fg-inverse-primary"] },
  wrong: { color: tokens.color["fg-warning-primary"], textDecorationLine: "underline" },
});

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: tokens.color["bg-neutral-primary"] },
  vignette: {
    experimental_backgroundImage: `radial-gradient(ellipse 105% 78% at 50% 22%, ${tokens.palette["primary-700"]}00 48%, ${tokens.palette["primary-alpha-500"]} 100%)`,
  },
  glow: {
    experimental_backgroundImage: `radial-gradient(ellipse 74% 60% at 63% 42%, ${tokens.palette["secondary-500"]} 0%, ${tokens.palette["secondary-500"]}00 100%)`,
  },
  stage: {
    marginTop: STAGE_TOP,
    marginHorizontal: tokens.spacing["side-margin"],
    minHeight: 180,
  },
  layer: { ...StyleSheet.absoluteFill, alignItems: "center" },
  content: { alignItems: "center" },
  writing: { maxWidth: 300 },
  input: { ...StyleSheet.absoluteFill, opacity: 0.01, color: "transparent" },
  author: { marginTop: tokens.spacing[16] },
  overlay: { mixBlendMode: "overlay" },
  feedback: { marginTop: tokens.spacing[20], minHeight: 20 },
});
