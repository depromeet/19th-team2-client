import { tokens } from "@team2/shared";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { PageHeading } from "@/components/PageHeading";
import { Screen } from "@/components/Screen";
import { Toast, useToast } from "@/components/Toast";
import { track } from "@/features/analytics/analytics";
import { OnboardingHeader } from "@/features/onboarding/OnboardingHeader";
import { rememberStep } from "@/features/onboarding/onboardingState";
import { useSettings } from "@/features/settings/SettingsProvider";
import { WageField } from "@/features/settings/WageField";
import { wageError } from "@/features/settings/wage";

/** 0.4 시간 가치(시급) 설정 */
export default function HourlyWageScreen() {
  const { hourlyWage, setHourlyWage, save } = useSettings();
  const [input, setInput] = useState(String(hourlyWage));
  const [pending, setPending] = useState(false);
  const toast = useToast();
  const valid = input !== "" && wageError(input) === null;

  useEffect(() => {
    rememberStep("/hourly-wage");
  }, []);

  // 이전 단계에 다녀오거나 앱을 다시 켜도 입력값이 남는다
  const change = (next: string) => {
    setInput(next);
    if (next !== "" && wageError(next) === null) setHourlyWage(Number(next));
  };
  const next = async () => {
    if (pending) return;
    track("button_click", { button_name: "next" });
    setPending(true);
    try {
      await save({ hourlyWage: Number(input) });
      track("setting_save", { setting_name: "hourly_wage" });
      router.push("/done");
    } catch {
      track("app_error", { error_type: "onboarding_save_failed" });
      toast.show({ icon: "alert", text: "설정값을 저장하지 못했어요" });
    } finally {
      setPending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Screen
        header={<OnboardingHeader step={2} previous="/select-apps" />}
        footer={<ActionButton label="다음" disabled={!valid || pending} onPress={next} />}
        scroll
      >
        <PageHeading title="시급을 설정해주세요" description="사용 시간을 금액으로 계산해요" />
        <View style={styles.field}>
          <WageField value={input} onChange={change} />
        </View>
      </Screen>
      <Toast message={toast.message} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  field: { marginTop: tokens.spacing[32] },
});
