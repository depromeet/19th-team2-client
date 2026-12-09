import { formatDuration, tokens } from "@team2/shared";
import { Button, Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeOut } from "react-native-reanimated";
import { AppIcon } from "@/components/AppIcon";
import { Checkbox } from "@/components/Checkbox";
import { ChipGroup } from "@/components/ChipGroup";
import { DayPicker } from "@/components/DayPicker";
import { Dialog } from "@/components/Dialog";
import { Screen } from "@/components/Screen";
import { Stepper } from "@/components/Stepper";
import { Toggle } from "@/components/Toggle";
import { TopBar } from "@/components/TopBar";
import { allApps } from "@/features/mock/data";
import { type AppLimit, defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";

const STEP = 30;
const QUICK = [30, 60, 120, 180].map((value) => ({ value, label: formatDuration(value) }));
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

type AppLimitFormProps = {
  /** 없으면 새 앱 제한 (2.2), 있으면 제한 앱 상세 (2.3) */
  appId?: string;
};

export function AppLimitForm({ appId }: AppLimitFormProps) {
  const { limits, setLimit, removeLimit } = useSettings();
  const isNew = !appId;
  const [selectedAppId, setSelectedAppId] = useState<string | null>(appId ?? null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [form, setForm] = useState<AppLimit>(
    appId && limits[appId] ? limits[appId] : { ...defaultAppLimit, intervalMinutes: 0 },
  );
  const app = allApps.find((a) => a.id === selectedAppId);
  const candidates = allApps.filter((a) => !limits[a.id]);
  // 2.2.5 앱 선택과 알림 주기 설정이 모두 끝나야 저장할 수 있다.
  const canSave = Boolean(selectedAppId) && form.intervalMinutes > 0;
  const update = (patch: Partial<AppLimit>) => setForm((prev) => ({ ...prev, ...patch }));

  const save = () => {
    if (!selectedAppId) return;
    setLimit(selectedAppId, form);
    router.back();
  };

  return (
    <Screen
      header={<TopBar back />}
      scroll
      footer={
        isNew ? (
          <Button label="저장하기" disabled={!canSave} onPress={save} />
        ) : (
          <View style={styles.footerRow}>
            <Button
              label="삭제하기"
              variant="outline"
              flex
              onPress={() => setConfirmDelete(true)}
            />
            <Button label="저장하기" flex disabled={!canSave} onPress={save} />
          </View>
        )
      }
    >
      {isNew ? (
        <View style={styles.box}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setPickerOpen(!pickerOpen)}
            style={styles.appRow}
          >
            <AppIcon app={app} size={34} />
            <View style={styles.flex}>
              <Text
                variant="title4_b_18"
                color={app ? "fg-neutral-primary" : "fg-neutral-disabled"}
              >
                {app ? app.name : "앱을 선택해 주세요."}
              </Text>
            </View>
            <Icon name="chevron-down" color="fg-neutral-tertiary" />
          </Pressable>
          {pickerOpen
            ? candidates.map((candidate, i) => (
                <Animated.View
                  key={candidate.id}
                  entering={FadeInDown.delay(i * 40).duration(200)}
                  exiting={FadeOut.duration(120)}
                >
                  <Pressable
                    onPress={() => {
                      setSelectedAppId(candidate.id);
                      setPickerOpen(false);
                    }}
                    style={styles.option}
                  >
                    <AppIcon app={candidate} size={28} />
                    <Text variant="body3_m_14">{candidate.name}</Text>
                  </Pressable>
                </Animated.View>
              ))
            : null}
        </View>
      ) : app ? (
        <View style={[styles.box, styles.appRow]}>
          <AppIcon app={app} size={34} />
          <View style={styles.flex}>
            <Text variant="title4_b_18">{app.name}</Text>
            <Text variant="caption5_r_13" color="fg-neutral-secondary">
              {`오늘 ${formatDuration(app.todayMinutes)} 사용`}
            </Text>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: form.enabled }}
            accessibilityLabel={`${app.name} 제한`}
            onPress={() => update({ enabled: !form.enabled })}
            style={[styles.power, form.enabled ? styles.powerOn : styles.powerOff]}
          >
            <Icon
              name="power"
              size={18}
              color={form.enabled ? "fg-inverse-primary" : "fg-neutral-tertiary"}
            />
          </Pressable>
        </View>
      ) : null}

      <View style={[styles.box, styles.settings]}>
        <View style={styles.block}>
          <Text variant="title5_b_16">미션 알림 주기</Text>
          <Text variant="caption5_r_13" color="fg-neutral-secondary">
            앱 사용 중 설정한 시간이 지나면 미션 알림을 보내요.
          </Text>
          <View style={styles.stepper}>
            <Stepper
              value={formatDuration(form.intervalMinutes)}
              caption="마다 미션이 와요"
              canDecrease={form.intervalMinutes > 0}
              onDecrease={() =>
                update({ intervalMinutes: Math.max(0, form.intervalMinutes - STEP) })
              }
              onIncrease={() => update({ intervalMinutes: form.intervalMinutes + STEP })}
            />
          </View>
          <ChipGroup
            options={QUICK}
            value={form.intervalMinutes}
            onChange={(intervalMinutes) => update({ intervalMinutes })}
          />
        </View>

        <View style={[styles.block, styles.divider, styles.inline]}>
          <View style={styles.flex}>
            <Text variant="title5_b_16">미션 쉬는 시간</Text>
            <Text variant="caption5_r_13" color="fg-neutral-secondary">
              밤 12시 ~ 아침 8시에는 보내지 않아요
            </Text>
          </View>
          <Toggle
            value={form.quietHours}
            onChange={(quietHours) => update({ quietHours })}
            accessibilityLabel="미션 쉬는 시간"
          />
        </View>

        <View style={[styles.block, styles.divider]}>
          <View style={styles.inline}>
            <View style={styles.flex}>
              <Text variant="title5_b_16">요일</Text>
            </View>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: form.days.length === 7 }}
              onPress={() => update({ days: form.days.length === 7 ? [] : EVERY_DAY })}
              style={styles.everyDay}
            >
              <Checkbox checked={form.days.length === 7} size={20} />
              <Text variant="body3_m_14">매일</Text>
            </Pressable>
          </View>
          <DayPicker value={form.days} onChange={(days) => update({ days })} />
        </View>
      </View>

      <Dialog
        visible={confirmDelete}
        onDismiss={() => setConfirmDelete(false)}
        title="정말 삭제할까요?"
        description="다시 되돌릴 수 없어요"
        actions={
          <View style={styles.footerRow}>
            <Button label="취소" variant="secondary" flex onPress={() => setConfirmDelete(false)} />
            <Button
              label="삭제하기"
              flex
              onPress={() => {
                if (appId) removeLimit(appId);
                setConfirmDelete(false);
                router.back();
              }}
            />
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footerRow: { flexDirection: "row", gap: tokens.spacing[8] },
  box: {
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-surface-primary"],
    marginBottom: tokens.spacing[8],
  },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
    padding: tokens.spacing[16],
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
    borderTopWidth: tokens.stroke[1],
    borderTopColor: tokens.color["border-neutral-disabled"],
  },
  power: {
    width: 32,
    height: 32,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  powerOn: { backgroundColor: tokens.color["fg-neutral-primary"] },
  powerOff: { backgroundColor: tokens.palette["gray-200"] },
  settings: { paddingHorizontal: tokens.spacing[16] },
  block: { paddingVertical: tokens.spacing[20], gap: tokens.spacing[4] },
  inline: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[12] },
  divider: {
    borderTopWidth: tokens.stroke[1],
    borderTopColor: tokens.color["border-neutral-disabled"],
  },
  stepper: { marginVertical: tokens.spacing[16] },
  everyDay: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[6],
    marginBottom: tokens.spacing[12],
  },
});
