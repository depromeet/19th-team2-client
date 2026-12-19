import { formatDuration, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { AppIcon } from "@/components/AppIcon";
import { AppName } from "@/components/AppName";
import { CheckCircle } from "@/components/CheckCircle";
import { DetailNav, NavIconButton } from "@/components/DetailNav";
import { enterStagger } from "@/components/motion";
import { Toast, useToast } from "@/components/Toast";
import { Toggle } from "@/components/Toggle";
import { IntervalPickerSheet } from "@/features/app-limit/IntervalPickerSheet";
import { AppPicker } from "@/features/screen-time/AppPicker";
import { type AppLimit, defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";

const STEP = 30;
// 휠에서 고를 수 있는 최댓값이 23시간 59분이라 하루를 넘지 않게 막는다.
const MAX_MINUTES = 24 * 60 - 1;
const QUICK_ADD = [
  { label: "30분", minutes: 30 },
  { label: "1시간", minutes: 60 },
  { label: "3시간", minutes: 180 },
];
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
// 시안 순서는 월요일부터. 값은 Date#getDay (0 = 일요일)
const DAYS = [
  { label: "월", day: 1 },
  { label: "화", day: 2 },
  { label: "수", day: 3 },
  { label: "목", day: 4 },
  { label: "금", day: 5 },
  { label: "토", day: 6 },
  { label: "일", day: 0 },
];

const sameLimit = (a: AppLimit, b: AppLimit) =>
  a.intervalMinutes === b.intervalMinutes &&
  a.quietHours === b.quietHours &&
  a.days.length === b.days.length &&
  a.days.every((day) => b.days.includes(day));

type AppLimitFormProps = {
  /** 없으면 앱 추가, 있으면 앱 상세 설정 */
  appId?: string;
};

/** 08 앱 상세 설정 · 앱 추가 (HandOff 마이페이지 최종) */
export function AppLimitForm({ appId }: AppLimitFormProps) {
  const { apps, registeredApps, rememberApps, limits, setLimit } = useSettings();
  const insets = useSafeAreaInsets();
  const isNew = !appId;
  const [selectedAppId, setSelectedAppId] = useState<string | null>(appId ?? null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [form, setForm] = useState<AppLimit>(
    appId && limits[appId]
      ? limits[appId]
      : { ...defaultAppLimit, intervalMinutes: 30, quietHours: false, days: [] },
  );
  const app = selectedAppId ? apps[selectedAppId] : undefined;
  // 요일이 하나도 없으면 미션이 한 번도 오지 않는다
  const canSave = Boolean(selectedAppId) && form.intervalMinutes > 0 && form.days.length > 0;
  // 바꾼 것 없이 저장을 누르면 버튼이 꺼지고, 다시 무언가 바꾸면 켜진다
  const [unchanged, setUnchanged] = useState(false);
  const toast = useToast();
  const update = (patch: Partial<AppLimit>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setUnchanged(false);
  };
  const setInterval = (minutes: number) =>
    update({ intervalMinutes: Math.max(0, Math.min(MAX_MINUTES, minutes)) });
  const everyDay = form.days.length === 7;

  const save = () => {
    if (!selectedAppId) return;
    const saved = isNew ? undefined : limits[selectedAppId];
    if (saved && sameLimit(saved, form)) {
      setUnchanged(true);
      toast.show({ icon: "alert", text: "바뀐 내용이 없어서 저장하지 못했어요" });
      return;
    }
    setLimit(selectedAppId, form);
    router.back();
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav
        title="앱 상세 설정"
        right={
          isNew ? null : (
            <NavIconButton
              accessibilityLabel="앱 추가"
              onPress={() => router.push("/app-limit/new")}
            >
              <Icon name="plus" color="gray-50" />
            </NavIconButton>
          )
        }
      />
      <ScrollView contentContainerStyle={styles.container}>
        <Animated.View entering={enterStagger(0)}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={app ? app.name || "선택한 앱" : "앱 선택하기"}
            disabled={!isNew}
            onPress={() => setPickerOpen(true)}
            style={styles.appRow}
          >
            {app ? <AppIcon app={app} size={28} /> : <View style={styles.placeholderIcon} />}
            <View style={styles.flex}>
              {app ? (
                <AppName app={app} variant="sub3_m_18" color="common-white" />
              ) : (
                <Text variant="sub3_m_18" color="gray-400">
                  앱을 선택해 주세요
                </Text>
              )}
            </View>
            {isNew ? <Icon name="chevron-right" size={20} color="gray-400" /> : null}
          </Pressable>
        </Animated.View>

        <Animated.View entering={enterStagger(1)} style={styles.block}>
          <View style={styles.blockTitle}>
            <Text variant="sub3_m_18" color="common-white">
              미션 알림 주기
            </Text>
            <Text variant="body2_r_16" color="gray-200">
              앱 사용 중 설정한 시간이 되면 미션을 보내요.
            </Text>
          </View>

          <View style={styles.interval}>
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${STEP}분 줄이기`}
                disabled={form.intervalMinutes <= STEP}
                onPress={() => setInterval(form.intervalMinutes - STEP)}
                style={[styles.stepButton, form.intervalMinutes <= STEP && styles.stepDisabled]}
              >
                <Icon name="minus" color="common-white" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`알림 주기 ${formatDuration(form.intervalMinutes)}, 눌러서 직접 고르기`}
                onPress={() => setWheelOpen(true)}
                style={styles.value}
              >
                <Text variant="title1_b_28" color="common-white" align="center">
                  {formatDuration(form.intervalMinutes)}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${STEP}분 늘리기`}
                onPress={() => setInterval(form.intervalMinutes + STEP)}
                style={styles.stepButton}
              >
                <Icon name="plus" color="common-white" />
              </Pressable>
            </View>
            <View style={styles.chips}>
              {QUICK_ADD.map((q) => {
                const on = form.intervalMinutes === q.minutes;
                return (
                  <Pressable
                    key={q.label}
                    accessibilityRole="button"
                    accessibilityLabel={`${q.label} 더하기`}
                    onPress={() => setInterval(form.intervalMinutes + q.minutes)}
                    style={[styles.chip, on && styles.chipOn]}
                  >
                    <Icon name="plus" size={14} color="common-white" />
                    <Text variant="body1_m_16" color="common-white">
                      {q.label}
                    </Text>
                  </Pressable>
                );
              })}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="30분으로 되돌리기"
                onPress={() => setInterval(STEP)}
                style={[styles.chip, styles.reset]}
              >
                <Icon name="arrows" size={16} color="common-white" />
              </Pressable>
            </View>
          </View>

          <View style={styles.days}>
            <View style={styles.daysHeader}>
              <Text variant="sub3_m_18" color="gray-100">
                요일
              </Text>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: everyDay }}
                onPress={() => update({ days: everyDay ? [] : EVERY_DAY })}
                style={styles.everyDay}
              >
                <CheckCircle checked={everyDay} size={20} />
                <Text variant="body1_m_16" color="gray-50">
                  매일
                </Text>
              </Pressable>
            </View>
            <View style={styles.dayRow}>
              {DAYS.map(({ label, day }) => {
                const on = form.days.includes(day);
                return (
                  <Pressable
                    key={label}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={`${label}요일`}
                    onPress={() =>
                      update({
                        days: on ? form.days.filter((d) => d !== day) : [...form.days, day],
                      })
                    }
                    style={[styles.day, on && styles.dayOn]}
                  >
                    <Text variant="body1_m_16" color="common-white" align="center">
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={enterStagger(2)} style={styles.quiet}>
          <View style={styles.quietText}>
            <Text variant="body1_m_16" color="common-white">
              미션 쉬는 시간
            </Text>
            <Text variant="body2_r_16" color="gray-400">
              밤 12시 ~ 아침 8시에는 보내지 않아요
            </Text>
          </View>
          <Toggle
            value={form.quietHours}
            onChange={(quietHours) => update({ quietHours })}
            accessibilityLabel="미션 쉬는 시간"
          />
        </Animated.View>
      </ScrollView>

      <View
        style={[
          styles.cta,
          { paddingBottom: Math.max(tokens.spacing[32], insets.bottom + tokens.spacing[8]) },
        ]}
      >
        <ActionButton label="저장하기" disabled={!canSave || unchanged} onPress={save} />
      </View>

      <AppPicker
        visible={pickerOpen}
        picked={registeredApps}
        onClose={() => setPickerOpen(false)}
        onPick={(picked) => {
          // 3.3.2.1 한 번에 한 앱만 등록한다. iOS 시스템 선택 화면은 여러 개를 고를 수 있어 첫 앱만 쓴다
          const first = picked[0];
          if (!first) return;
          rememberApps([first]);
          setSelectedAppId(first.id);
          setPickerOpen(false);
        }}
      />
      <IntervalPickerSheet
        visible={wheelOpen}
        minutes={form.intervalMinutes}
        onClose={() => setWheelOpen(false)}
        onConfirm={(minutes) => {
          setInterval(minutes);
          setWheelOpen(false);
        }}
      />
      <Toast message={toast.message} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  container: { gap: tokens.spacing[24], padding: tokens.spacing[20] },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-700"],
  },
  placeholderIcon: {
    width: 28,
    height: 28,
    borderRadius: tokens.radius[4],
    backgroundColor: tokens.palette["black-alpha-600"],
  },
  block: {
    gap: 28,
    padding: tokens.spacing[20],
    borderRadius: tokens.radius[24],
    backgroundColor: tokens.palette["gray-700"],
  },
  blockTitle: { gap: tokens.spacing[6] },
  interval: { gap: tokens.spacing[16] },
  stepper: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing[6],
    paddingHorizontal: tokens.spacing[8],
  },
  stepButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  stepDisabled: { opacity: 0.5 },
  value: { flex: 1 },
  chips: { flexDirection: "row", justifyContent: "center", gap: tokens.spacing[8] },
  chip: {
    height: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[4],
    paddingHorizontal: tokens.spacing[10],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["black-alpha-400"],
  },
  chipOn: { backgroundColor: tokens.palette["primary-400"] },
  reset: { width: 32, paddingHorizontal: 0, justifyContent: "center" },
  days: { gap: tokens.spacing[12] },
  daysHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  everyDay: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[4] },
  dayRow: { flexDirection: "row", gap: tokens.spacing[4] },
  day: {
    flex: 1,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.palette["black-alpha-400"],
  },
  dayOn: { backgroundColor: tokens.palette["primary-400"] },
  quiet: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[4],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-700"],
  },
  quietText: { flex: 1, gap: tokens.spacing[4] },
  cta: { paddingTop: tokens.spacing[12], paddingHorizontal: tokens.spacing["side-margin"] },
});
