import { tokens } from "@team2/shared";
import { Button, Text } from "@team2/ui";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { StepBar } from "@/components/StepBar";
import { finishMission, MissionShell } from "@/features/mission/MissionShell";
import { quizQuestions } from "@/features/mock/data";

const TIME_LIMIT = 60;
const LETTERS = ["A", "B", "C", "D"];

/** 3.3.4 상식 퀴즈: 3문제, 남은 시간 표시 */
export default function QuizScreen() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState(false);
  const [left, setLeft] = useState(TIME_LIMIT);
  const q = quizQuestions[index];

  useEffect(() => {
    if (left <= 0) {
      finishMission("quiz");
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  if (!q) return null;

  const confirm = () => {
    // 3.3.4 틀렸을 때 처리는 미정이라, 다시 고르게 한다.
    if (picked !== q.answer) {
      setWrong(true);
      return;
    }
    if (index === quizQuestions.length - 1) finishMission("quiz");
    else {
      setIndex(index + 1);
      setPicked(null);
      setWrong(false);
    }
  };

  return (
    <MissionShell
      title="상식 퀴즈"
      right={
        <View style={styles.timer}>
          <Text variant="caption2_b_12" color="fg-inverse-primary">
            {`00:${String(left).padStart(2, "0")}`}
          </Text>
        </View>
      }
      footer={
        <>
          <Text
            variant="caption5_r_13"
            color={wrong ? "fg-warning-primary" : "fg-neutral-tertiary"}
            align="center"
          >
            {wrong ? "틀렸어요. 다시 골라 보세요" : "맞히면 다음 문제로 넘어가요"}
          </Text>
          <Button label="확인" disabled={picked === null} onPress={confirm} />
        </>
      }
    >
      <StepBar total={quizQuestions.length} current={index + 1} />
      <View style={styles.question}>
        <Text variant="title2_b_24">{q.question}</Text>
      </View>
      <View style={styles.options}>
        {q.options.map((option, i) => {
          const selected = picked === i;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => {
                setPicked(i);
                setWrong(false);
              }}
              style={[styles.option, selected && styles.selected]}
            >
              <View style={styles.letter}>
                <Text variant="caption2_b_12" color="fg-inverse-primary">
                  {LETTERS[i] ?? ""}
                </Text>
              </View>
              <Text variant="sub2_b_15">{option}</Text>
            </Pressable>
          );
        })}
      </View>
    </MissionShell>
  );
}

const styles = StyleSheet.create({
  timer: {
    paddingHorizontal: tokens.spacing[12],
    paddingVertical: tokens.spacing[4],
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["fg-neutral-primary"],
  },
  question: { marginTop: tokens.spacing[32], marginBottom: tokens.spacing[24] },
  options: { gap: tokens.spacing[12] },
  option: {
    height: 56,
    paddingHorizontal: tokens.spacing[16],
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    borderRadius: tokens.radius[12],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  selected: { backgroundColor: tokens.color["bg-brand-weak"] },
  letter: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["fg-neutral-primary"],
    alignItems: "center",
    justifyContent: "center",
  },
});
