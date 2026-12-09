import { tokens } from "@team2/shared";
import { Button, Icon, Text } from "@team2/ui";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  FadeInRight,
  FadeOutLeft,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { StepBar } from "@/components/StepBar";
import { finishMission, MissionShell, useIsPreview } from "@/features/mission/MissionShell";
import { pickQuiz } from "@/features/mock/data";

const TIME_LIMIT = 60;
const LETTERS = ["A", "B", "C", "D"];

/** 3.3.4 상식 퀴즈: 3문제, 남은 시간 표시 */
export default function QuizScreen() {
  const preview = useIsPreview();
  const [questions] = useState(() => pickQuiz(3));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [left, setLeft] = useState(TIME_LIMIT);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const q = questions[index];

  useEffect(() => {
    if (left <= 0) {
      finishMission("quiz", preview);
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, preview]);

  if (!q) return null;

  const confirm = () => {
    // 3.3.4 틀렸을 때 처리는 미정이라, 흔들어 알려 주고 다시 고르게 한다.
    if (picked !== q.answer) {
      setResult("wrong");
      shake.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-6, { duration: 50 }),
        withTiming(0, { duration: 50 }),
      );
      return;
    }
    setResult("correct");
    setTimeout(() => {
      if (index === questions.length - 1) finishMission("quiz", preview);
      else {
        setIndex(index + 1);
        setPicked(null);
        setResult(null);
      }
    }, 600);
  };

  return (
    <MissionShell
      title="상식 퀴즈"
      right={
        <View style={[styles.timer, left <= 10 && styles.timerUrgent]}>
          <Text variant="caption2_b_12" color="fg-inverse-primary">
            {`00:${String(left).padStart(2, "0")}`}
          </Text>
        </View>
      }
      footer={
        <>
          <Text
            variant="caption5_r_13"
            color={
              result === "wrong"
                ? "fg-warning-primary"
                : result === "correct"
                  ? "fg-positive-primary"
                  : "fg-neutral-tertiary"
            }
            align="center"
          >
            {result === "wrong"
              ? "틀렸어요. 다시 골라 보세요"
              : result === "correct"
                ? "정답이에요!"
                : "맞히면 다음 문제로 넘어가요"}
          </Text>
          <Button
            label="확인"
            disabled={picked === null || result === "correct"}
            onPress={confirm}
          />
        </>
      }
    >
      <StepBar total={questions.length} current={index + 1} />
      <Animated.View
        key={index}
        entering={FadeInRight.duration(260)}
        exiting={FadeOutLeft.duration(180)}
      >
        <View style={styles.question}>
          <Text variant="title2_b_24">{q.question}</Text>
        </View>
        <Animated.View style={[styles.options, shakeStyle]}>
          {q.options.map((option, i) => {
            const selected = picked === i;
            const correct = selected && result === "correct";
            const wrong = selected && result === "wrong";
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                disabled={result === "correct"}
                onPress={() => {
                  setPicked(i);
                  setResult(null);
                }}
                style={[
                  styles.option,
                  selected && styles.selected,
                  correct && styles.correct,
                  wrong && styles.wrong,
                ]}
              >
                <View style={styles.letter}>
                  <Text variant="caption2_b_12" color="fg-inverse-primary">
                    {LETTERS[i] ?? ""}
                  </Text>
                </View>
                <View style={styles.flex}>
                  <Text variant="sub2_b_15">{option}</Text>
                </View>
                {correct ? <Icon name="check" size={20} color="fg-positive-primary" /> : null}
              </Pressable>
            );
          })}
        </Animated.View>
      </Animated.View>
    </MissionShell>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  timer: {
    paddingHorizontal: tokens.spacing[12],
    paddingVertical: tokens.spacing[4],
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["fg-neutral-primary"],
  },
  timerUrgent: { backgroundColor: tokens.color["bg-warning-solid"] },
  question: { marginTop: tokens.spacing[32], marginBottom: tokens.spacing[24] },
  options: { gap: tokens.spacing[12] },
  option: {
    height: 56,
    paddingHorizontal: tokens.spacing[16],
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    borderRadius: tokens.radius[12],
    borderWidth: tokens.stroke["1_5"],
    borderColor: "transparent",
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  selected: {
    backgroundColor: tokens.color["bg-brand-weak"],
    borderColor: tokens.color["border-brand-weak"],
  },
  correct: {
    backgroundColor: tokens.color["bg-positive-weak"],
    borderColor: tokens.color["border-positive-solid"],
  },
  wrong: {
    backgroundColor: tokens.color["bg-warning-weak"],
    borderColor: tokens.color["border-warning-solid"],
  },
  letter: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["fg-neutral-primary"],
    alignItems: "center",
    justifyContent: "center",
  },
});
