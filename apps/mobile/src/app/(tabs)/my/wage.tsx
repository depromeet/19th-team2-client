import { tokens } from "@team2/shared";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { DetailNav } from "@/components/DetailNav";
import { PageHeading } from "@/components/PageHeading";
import { Screen } from "@/components/Screen";
import { track } from "@/features/analytics/analytics";
import { useTodayUsage } from "@/features/screen-time/useTodayUsage";
import { useSettings } from "@/features/settings/SettingsProvider";
import { WageField } from "@/features/settings/WageField";
import { wageError } from "@/features/settings/wage";

/** 3.2 내 1시간의 가치 변경. 이미 쓴 시간의 금액은 그대로 두고 지금부터 새 시급으로 센다 */
export default function MyWageScreen() {
  const { hourlyWage, changeHourlyWage } = useSettings();
  const usage = useTodayUsage();
  const [input, setInput] = useState(String(hourlyWage));
  const next = Number(input);
  const canSave = input !== "" && wageError(input) === null && next !== hourlyWage;

  const save = () => {
    track("button_click", { button_name: "save" });
    changeHourlyWage(next, usage.byApp);
    track("setting_save", { setting_name: "hourly_wage" });
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Screen
        header={<DetailNav />}
        footer={<ActionButton label="저장하기" disabled={!canSave} onPress={save} />}
        scroll
      >
        <PageHeading
          title="내 시간의 가치를 설정해주세요"
          description="시급을 기준으로 사용 시간을 돈으로 환산해요"
        />
        <View style={styles.field}>
          <WageField value={input} onChange={setInput} />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  field: { marginTop: tokens.spacing[32] },
});
