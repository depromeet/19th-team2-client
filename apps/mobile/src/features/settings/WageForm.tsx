import { formatNumber, MINIMUM_WAGE, tokens } from "@team2/shared";
import { Button, fontFamilyByWeight, Text } from "@team2/ui";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Screen } from "@/components/Screen";
import { StepBar } from "@/components/StepBar";
import { TopBar } from "@/components/TopBar";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 시급 입력 폼. 온보딩(0.4.2)과 마이 > 내 1시간의 가치(4.2.2)가 함께 쓴다. */
export function WageForm({ step = false, onDone }: { step?: boolean; onDone: () => void }) {
  const { hourlyWage, setHourlyWage } = useSettings();
  const [mode, setMode] = useState<"custom" | "minimum">(
    hourlyWage === MINIMUM_WAGE ? "minimum" : "custom",
  );
  const [input, setInput] = useState(hourlyWage === MINIMUM_WAGE ? "" : String(hourlyWage));
  const value = Number(input.replace(/\D/g, ""));
  // 0원은 계산 의미가 없어 막는다. 최소·최대 금액은 아직 미정 (0.4.3).
  const valid = mode === "minimum" || value > 0;

  const save = () => {
    setHourlyWage(mode === "minimum" ? MINIMUM_WAGE : value);
    onDone();
  };

  return (
    <Screen
      header={<TopBar back title={step ? undefined : "내 1시간의 가치"} centerTitle />}
      footer={<Button label={step ? "다음" : "저장하기"} disabled={!valid} onPress={save} />}
      scroll
    >
      {step ? <StepBar total={2} current={2} /> : null}
      <View style={styles.heading}>
        {step ? <Text variant="title1_b_28">{"내 1시간의 가치를\n정해 주세요"}</Text> : null}
        <Text variant="body5_r_15" color="fg-neutral-tertiary">
          {step
            ? "이 기준으로 쓴 시간을 돈으로 바꿔요"
            : "쓴 시간을 이 금액으로 바꿔서 보여 드려요"}
        </Text>
      </View>

      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected: mode === "custom" }}
        onPress={() => setMode("custom")}
        style={[styles.option, mode === "custom" && styles.optionSelected]}
      >
        <Text
          variant="title5_b_16"
          color={mode === "custom" ? "fg-inverse-primary" : "fg-neutral-primary"}
        >
          내 시급 입력하기
        </Text>
        <Text
          variant="caption5_r_13"
          color={mode === "custom" ? "fg-inverse-secondary" : "fg-neutral-tertiary"}
        >
          알바나 월급 기준으로 직접 넣어요
        </Text>
        {mode === "custom" ? (
          <View style={styles.inputBox}>
            <TextInput
              value={input ? formatNumber(value) : ""}
              onChangeText={setInput}
              placeholder={formatNumber(MINIMUM_WAGE)}
              placeholderTextColor={tokens.color["fg-inverse-tertiary"]}
              keyboardType="number-pad"
              autoFocus
              style={styles.input}
              accessibilityLabel="시급"
            />
            <Text variant="body6_r_14" color="fg-inverse-secondary">
              원 / 1시간
            </Text>
          </View>
        ) : null}
      </Pressable>

      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected: mode === "minimum" }}
        onPress={() => setMode("minimum")}
        style={[styles.option, mode === "minimum" && styles.optionSelected]}
      >
        <Text
          variant="title5_b_16"
          color={mode === "minimum" ? "fg-inverse-primary" : "fg-neutral-primary"}
        >
          최저시급으로 하기
        </Text>
        <Text
          variant="caption5_r_13"
          color={mode === "minimum" ? "fg-inverse-secondary" : "fg-neutral-tertiary"}
        >
          {`2026년 최저시급 ${formatNumber(MINIMUM_WAGE)}원`}
        </Text>
      </Pressable>

      {step ? null : (
        <Text variant="caption5_r_13" color="fg-neutral-tertiary">
          {"바꾼 금액은 오늘부터 적용돼요\n지난 기록은 그대로 남아요"}
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    marginTop: tokens.spacing[24],
    marginBottom: tokens.spacing[20],
    gap: tokens.spacing[8],
  },
  option: {
    padding: tokens.spacing[20],
    gap: tokens.spacing[4],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.color["bg-surface-primary"],
    marginBottom: tokens.spacing[8],
  },
  optionSelected: { backgroundColor: tokens.palette["gray-700"] },
  inputBox: {
    marginTop: tokens.spacing[12],
    height: 64,
    paddingHorizontal: tokens.spacing[20],
    flexDirection: "row",
    alignItems: "center",
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["white-alpha-200"],
  },
  input: {
    flex: 1,
    fontFamily: fontFamilyByWeight[700],
    fontSize: tokens.typography.title2_b_24.fontSize,
    color: tokens.color["fg-inverse-primary"],
  },
});
