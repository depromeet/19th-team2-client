import { formatDuration, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { AppIcon } from "@/components/AppIcon";
import { AppName } from "@/components/AppName";
import { DetailNav } from "@/components/DetailNav";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { Toast, useToast } from "@/components/Toast";
import { track } from "@/features/analytics/analytics";
import { IntervalPickerSheet } from "@/features/app-limit/IntervalPickerSheet";
import type { TrackedApp } from "@/features/screen-time/types";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 3.3.3.4 앱 상세 설정. 이미 삭제한 앱이면 홈으로 돌려보낸다 */
export default function AppLimitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { limits, apps, loaded } = useSettings();
  const limit = limits[id];
  const app = apps[id];
  const missing = loaded && !limit;

  useEffect(() => {
    if (missing) router.dismissTo({ pathname: "/dashboard", params: { notice: "unmanaged" } });
  }, [missing]);

  // 저장된 설정을 읽기 전에 폼을 만들면 기본값으로 시작해 버린다
  return limit && app ? <Detail app={app} saved={limit.intervalMinutes} /> : null;
}

function Detail({ app, saved }: { app: TrackedApp; saved: number }) {
  const { setAlertInterval } = useSettings();
  const [minutes, setMinutes] = useState(saved);
  const [pickerOpen, setPickerOpen] = useState(false);
  const toast = useToast();

  const save = () => {
    track("button_click", { button_name: "save" });
    if (minutes === saved) {
      toast.show({ icon: "alert", text: "변경된 설정이 없어요" });
      return;
    }
    setAlertInterval(app.id, minutes);
    track("setting_save", {
      setting_name: "notification_interval",
      previous_interval_minutes: saved,
      new_interval_minutes: minutes,
    });
    router.back();
  };

  return (
    <View style={styles.flex}>
      <Screen
        header={<DetailNav title="앱 상세 설정" />}
        footer={<ActionButton label="저장하기" onPress={save} />}
      >
        <View style={styles.app}>
          <AppIcon app={app} size={56} />
          <AppName app={app} variant="sub3_m_18" color="gray-700" />
        </View>
        <View style={styles.interval}>
          <Text variant="body1_m_16" color="gray-700">
            알림 주기 설정
          </Text>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`알림 주기 ${formatDuration(minutes)}`}
            onPress={() => setPickerOpen(true)}
            style={styles.row}
          >
            <Text variant="sub2_m_20" color="gray-700">
              {formatDuration(minutes)}
            </Text>
            <Icon name="chevron-right" size={20} color="gray-400" />
          </PressableScale>
          <Text variant="caption2_r_12" color="gray-400">
            설정한 시간만큼 앱을 사용하면 미션 알림을 보내요
          </Text>
        </View>
      </Screen>
      <IntervalPickerSheet
        visible={pickerOpen}
        minutes={minutes}
        onClose={() => setPickerOpen(false)}
        onConfirm={(next) => {
          setMinutes(next);
          setPickerOpen(false);
        }}
      />
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  app: { alignItems: "center", gap: tokens.spacing[8] },
  interval: { gap: tokens.spacing[12], marginTop: tokens.spacing[32] },
  row: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["common-white"],
  },
});
