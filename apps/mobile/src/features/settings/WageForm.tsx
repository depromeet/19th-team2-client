import { formatNumber, MINIMUM_WAGE, tokens } from "@team2/shared";
import { Button, fontFamilyByWeight, Text } from "@team2/ui";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import Animated from "react-native-reanimated";
import { enterStagger } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { StepBar } from "@/components/StepBar";
import { TopBar } from "@/components/TopBar";
import { useSettings } from "@/features/settings/SettingsProvider";

/**
 * 시급 입력 폼 (HandOff 온보딩5_시간가치설정).
 * 온보딩(0.4.2)과 마이 > 내 1시간의 가치(4.2.2)가 함께 쓴다.
 */
export function WageForm({ step = false, onDone }: { step?: boolean; onDone: () => void }) {
  const { hourlyWage, setHourlyWage } = useSettings();
  const [input, setInput] = useState(String(hourlyWage));
  const value = Number(input.replace(/\D/g, ""));
  // 0원은 계산 의미가 없어 막는다. 최소·최대 금액은 아직 미정 (0.4.3).
  const valid = value > 0;

  const save = () => {
    setHourlyWage(value);
    onDone();
  };

  return (
    <Screen
      background="bg-neutral-primary"
      header={<TopBar back title={step ? undefined : "내 1시간의 가치"} centerTitle />}
      footer={<Button label={step ? "다음" : "저장하기"} disabled={!valid} onPress={save} />}
      scroll
    >
      {step ? <StepBar total={2} current={2} /> : null}
      <View style={styles.heading}>
        {step ? <Text variant="title2_b_24">{"내 1시간의\n가치를 정해주세요"}</Text> : null}
        <Text variant="caption2_r_12" color="fg-neutral-tertiary">
          {step
            ? "이 기준으로 쓴 시간을 돈으로 바꿔요"
            : "쓴 시간을 이 금액으로 바꿔서 보여 드려요"}
        </Text>
      </View>

      <Animated.View entering={enterStagger(0)} style={styles.card}>
        <View style={styles.cardHeader}>
          <Text variant="body1_m_14">내 시급 입력하기</Text>
          {/* 최저시급으로 되돌리기 */}
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setInput(String(MINIMUM_WAGE))}
          >
            <Text variant="caption2_r_12" color="fg-neutral-tertiary">
              기본 최저시급
            </Text>
          </Pressable>
        </View>
        <View style={styles.inputBox}>
          <TextInput
            value={input ? formatNumber(value) : ""}
            onChangeText={setInput}
            placeholder={formatNumber(MINIMUM_WAGE)}
            placeholderTextColor={tokens.color["fg-neutral-disabled"]}
            keyboardType="number-pad"
            style={styles.input}
            accessibilityLabel="시급"
          />
          <Text variant="caption2_r_12" color="fg-neutral-tertiary">
            원 / 1시간
          </Text>
        </View>
      </Animated.View>

      {step ? null : (
        <View style={styles.note}>
          <Text variant="caption2_r_12" color="fg-neutral-tertiary">
            {"바꾼 금액은 오늘부터 적용돼요\n지난 기록은 그대로 남아요"}
          </Text>
        </View>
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
  card: {
    padding: tokens.spacing[16],
    gap: tokens.spacing[12],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-70"],
  },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  inputBox: {
    height: 48,
    paddingHorizontal: tokens.spacing[12],
    flexDirection: "row",
    alignItems: "center",
    borderRadius: tokens.radius[12],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  input: {
    flex: 1,
    fontFamily: fontFamilyByWeight[700],
    fontSize: tokens.typography.title4_b_18.fontSize,
    color: tokens.color["fg-neutral-primary"],
  },
  note: { marginTop: tokens.spacing[16] },
});
