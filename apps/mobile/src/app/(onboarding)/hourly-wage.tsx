import { formatNumber, MINIMUM_WAGE, tokens } from "@team2/shared";
import { fontFamilyByWeight, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { Screen } from "@/components/Screen";
import { OnboardingHeader } from "@/features/onboarding/OnboardingHeader";
import { OnboardingHeading } from "@/features/onboarding/OnboardingHeading";
import { useSettings } from "@/features/settings/SettingsProvider";
import { wageError } from "@/features/settings/wage";

/** 0.5 시간 가치(시급) 설정 */
export default function HourlyWageScreen() {
  const { hourlyWage, setHourlyWage } = useSettings();
  const [input, setInput] = useState(String(hourlyWage));
  const [editing, setEditing] = useState(false);
  const error = wageError(input);

  const next = () => {
    setHourlyWage(Number(input));
    router.push("/done");
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Screen
        header={<OnboardingHeader step={2} />}
        footer={
          <ActionButton
            label="다음"
            type="white"
            disabled={input === "" || error !== null}
            onPress={next}
          />
        }
        scroll
      >
        <OnboardingHeading
          title={"내 시간의 가치를\n설정해주세요"}
          description={"시급을 기준으로\n사용 시간을 돈으로 환산해요."}
        />
        <View style={styles.form}>
          <View style={styles.label}>
            <Text variant="body1_m_16" color="gray-50">
              시급 입력
            </Text>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setInput(String(MINIMUM_WAGE))}
              style={styles.minimum}
            >
              <Text variant="caption2_r_12" color="gray-50">
                최저시급 적용
              </Text>
            </Pressable>
          </View>
          <View style={[styles.field, editing && styles.focused, error !== null && styles.invalid]}>
            <Text variant="sub3_m_18" color="gray-200">
              ₩
            </Text>
            <TextInput
              // 입력 중에 쉼표를 넣으면 글자 수가 바뀌어 커서가 끝으로 튄다. 쉼표는 입력을 마친 뒤에만 붙인다
              value={editing || input === "" ? input : formatNumber(Number(input))}
              onChangeText={(text) => setInput(text.replace(/\D/g, ""))}
              onFocus={() => setEditing(true)}
              onBlur={() => setEditing(false)}
              keyboardType="number-pad"
              style={styles.input}
              accessibilityLabel="시급"
            />
          </View>
          {error ? (
            <View style={styles.error} accessibilityLiveRegion="polite">
              <Text variant="caption2_r_12" color="red-500">
                {error}
              </Text>
            </View>
          ) : null}
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  form: { marginTop: tokens.spacing[32], gap: tokens.spacing[10] },
  label: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: tokens.spacing[4],
  },
  minimum: {
    padding: tokens.spacing[8],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.palette["white-alpha-100"],
  },
  field: {
    height: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[4],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    borderWidth: 1,
    borderColor: tokens.palette["gray-800"],
    backgroundColor: tokens.palette["gray-800"],
  },
  focused: {
    borderColor: tokens.palette["gray-600"],
    backgroundColor: tokens.palette["gray-700"],
  },
  invalid: {
    borderColor: tokens.palette["red-600"],
    backgroundColor: tokens.palette["gray-800"],
  },
  // TextInput은 Text variant를 못 받아 sub1_m_24 값을 그대로 쓴다
  input: {
    flex: 1,
    padding: 0,
    color: tokens.palette["gray-50"],
    fontFamily: fontFamilyByWeight[500],
    fontSize: tokens.typography.sub1_m_24.fontSize,
  },
  error: { paddingHorizontal: tokens.spacing[4] },
});
