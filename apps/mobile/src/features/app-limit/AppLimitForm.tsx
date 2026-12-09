import { formatDuration, tokens } from "@team2/shared";
import { Button, Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { AppIcon } from "@/components/AppIcon";
import { AppPickerSheet } from "@/components/AppPickerSheet";
import { Checkbox } from "@/components/Checkbox";
import { DayPicker } from "@/components/DayPicker";
import { enterStagger } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { Stepper } from "@/components/Stepper";
import { Toggle } from "@/components/Toggle";
import { TopBar } from "@/components/TopBar";
import { allApps } from "@/features/mock/data";
import { type AppLimit, defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";

const STEP = 30;
// HandOff 예시의 최댓값이 23시간 59분이라 하루를 넘지 않게 막는다.
const MAX_MINUTES = 24 * 60 - 1;
const QUICK_ADD = [
  { label: "+ 30분", minutes: 30 },
  { label: "+ 1시간", minutes: 60 },
  { label: "+ 3시간", minutes: 180 },
];
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

type AppLimitFormProps = {
  /** 없으면 앱 추가 (2.2), 있으면 앱 상세 (2.3) */
  appId?: string;
};

/** HandOff 프리런칭 app · 앱 추가 / 앱 상세 */
export function AppLimitForm({ appId }: AppLimitFormProps) {
  const { limits, setLimit } = useSettings();
  const isNew = !appId;
  const [selectedAppId, setSelectedAppId] = useState<string | null>(appId ?? null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [form, setForm] = useState<AppLimit>(
    appId && limits[appId]
      ? limits[appId]
      : { ...defaultAppLimit, intervalMinutes: 0, quietHours: false, days: [] },
  );
  const app = allApps.find((a) => a.id === selectedAppId);
  const candidates = allApps.filter((a) => !limits[a.id] || a.id === selectedAppId);
  // 2.2.5 앱 선택과 알림 주기 설정이 모두 끝나야 저장할 수 있다.
  const canSave = Boolean(selectedAppId) && form.intervalMinutes > 0;
  const update = (patch: Partial<AppLimit>) => setForm((prev) => ({ ...prev, ...patch }));
  const setInterval = (minutes: number) =>
    update({ intervalMinutes: Math.max(0, Math.min(MAX_MINUTES, minutes)) });

  const save = () => {
    if (!selectedAppId) return;
    setLimit(selectedAppId, form);
    router.back();
  };

  return (
    <Screen
      header={<TopBar back />}
      scroll
      footer={<Button label={isNew ? "다음" : "저장"} disabled={!canSave} onPress={save} />}
    >
      <Animated.View entering={enterStagger(0)}>
        <Pressable
          accessibilityRole="button"
          disabled={!isNew}
          onPress={() => setPickerOpen(true)}
          style={[styles.card, styles.appRow]}
        >
          {app ? <AppIcon app={app} size={24} /> : <View style={styles.placeholderIcon} />}
          <View style={styles.flex}>
            <Text variant="body1_m_16" color={app ? "fg-neutral-primary" : "fg-neutral-disabled"}>
              {app ? app.name : "앱을 선택해 주세요"}
            </Text>
          </View>
          <Icon name="chevron-right" color="fg-neutral-secondary" />
        </Pressable>
      </Animated.View>

      <Animated.View entering={enterStagger(1)} style={[styles.card, styles.block]}>
        <View>
          <Text variant="body1_m_16">미션 알림 주기</Text>
          <Text variant="caption2_r_12" color="fg-neutral-tertiary">
            앱 사용 중 설정한 시간이 되면 미션을 보내요.
          </Text>
        </View>
        <Stepper
          value={formatDuration(form.intervalMinutes)}
          canDecrease={form.intervalMinutes > 0}
          onDecrease={() => setInterval(form.intervalMinutes - STEP)}
          onIncrease={() => setInterval(form.intervalMinutes + STEP)}
        />
        <View style={styles.quick}>
          {QUICK_ADD.map((q) => (
            <Pressable
              key={q.label}
              accessibilityRole="button"
              onPress={() => setInterval(form.intervalMinutes + q.minutes)}
              style={styles.chip}
            >
              <Text variant="caption2_r_12" color="fg-neutral-secondary">
                {q.label}
              </Text>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="초기화"
            onPress={() => setInterval(0)}
            style={styles.reset}
          >
            <Icon name="refresh" size={14} color="fg-neutral-tertiary" />
          </Pressable>
        </View>

        <View style={styles.daysHeader}>
          <Text variant="body1_m_14">요일</Text>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: form.days.length === 7 }}
            onPress={() => update({ days: form.days.length === 7 ? [] : EVERY_DAY })}
            style={styles.everyDay}
          >
            <Checkbox checked={form.days.length === 7} size={14} />
            <Text variant="caption2_r_12" color="fg-neutral-secondary">
              매일
            </Text>
          </Pressable>
        </View>
        <DayPicker value={form.days} onChange={(days) => update({ days })} />
      </Animated.View>

      <Animated.View entering={enterStagger(2)} style={[styles.card, styles.quiet]}>
        <View style={styles.flex}>
          <Text variant="body1_m_14">미션 쉬는 시간</Text>
          <Text variant="caption2_r_12" color="fg-neutral-tertiary">
            밤 12시 ~ 아침 8시에는 보내지 않아요
          </Text>
        </View>
        <Toggle
          value={form.quietHours}
          onChange={(quietHours) => update({ quietHours })}
          accessibilityLabel="미션 쉬는 시간"
        />
      </Animated.View>

      <AppPickerSheet
        visible={pickerOpen}
        apps={candidates}
        onClose={() => setPickerOpen(false)}
        onPick={(picked) => {
          setSelectedAppId(picked.id);
          setPickerOpen(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-surface-primary"],
    marginBottom: tokens.spacing[12],
  },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
    padding: tokens.spacing[16],
  },
  placeholderIcon: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius[4],
    backgroundColor: tokens.palette["gray-100"],
  },
  block: { padding: tokens.spacing[20], gap: tokens.spacing[16] },
  quick: { flexDirection: "row", justifyContent: "center", gap: tokens.spacing[6] },
  chip: {
    paddingHorizontal: tokens.spacing[10],
    paddingVertical: tokens.spacing[6],
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["gray-70"],
  },
  reset: {
    width: 28,
    height: 28,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["gray-70"],
  },
  daysHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  everyDay: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[4] },
  quiet: {
    flexDirection: "row",
    alignItems: "center",
    padding: tokens.spacing[20],
    gap: tokens.spacing[12],
  },
});
