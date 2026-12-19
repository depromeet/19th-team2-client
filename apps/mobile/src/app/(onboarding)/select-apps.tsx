import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";
import { ActionButton } from "@/components/ActionButton";
import { AppIcon } from "@/components/AppIcon";
import { AppName } from "@/components/AppName";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { Toast, useToast } from "@/components/Toast";
import { OnboardingHeader } from "@/features/onboarding/OnboardingHeader";
import { OnboardingHeading } from "@/features/onboarding/OnboardingHeading";
import { AppPicker } from "@/features/screen-time/AppPicker";
import type { TrackedApp } from "@/features/screen-time/types";
import { defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";

const MAX_APPS = 5;

/** 0.4 관리 앱 선택 */
export default function SelectAppsScreen() {
  const { setLimit, rememberApps } = useSettings();
  const [selected, setSelected] = useState<TrackedApp[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const toast = useToast();
  const showFull = () => toast.show({ icon: "alert", text: "최대 5개까지 선택할 수 있어요" });

  const add = (apps: TrackedApp[]) => {
    const next = [...selected, ...apps];
    setSelected(next.slice(0, MAX_APPS));
    setPickerOpen(false);
    // iOS 시스템 선택 화면은 한 번에 여러 개를 고를 수 있어 넘친 앱은 버린다
    if (next.length > MAX_APPS) showFull();
  };
  const remove = (id: string) => {
    const next = selected.filter((app) => app.id !== id);
    setSelected(next);
    toast.show({ icon: "delete", text: next.length === 0 ? "모두 삭제했어요" : "삭제했어요" });
  };
  const next = () => {
    rememberApps(selected);
    for (const app of selected) setLimit(app.id, defaultAppLimit);
    router.push("/hourly-wage");
  };

  return (
    <View style={styles.flex}>
      <Screen
        header={<OnboardingHeader step={1} />}
        footer={
          <ActionButton label="다음" type="white" disabled={selected.length === 0} onPress={next} />
        }
        scroll
      >
        <OnboardingHeading
          title={"제한할 앱을\n골라주세요"}
          description={"사용 시간을 확인할 앱을\n하나 이상 선택해 주세요."}
        />
        <PressableScale
          accessibilityRole="button"
          onPress={() => (selected.length >= MAX_APPS ? showFull() : setPickerOpen(true))}
          style={styles.add}
        >
          <Text variant="body1_m_16" color="gray-50">
            앱 추가하기
          </Text>
          <Icon name="plus" color="gray-50" />
        </PressableScale>

        <Animated.View layout={LinearTransition} style={styles.list}>
          {selected.map((app) => (
            <Animated.View
              key={app.id}
              entering={enterStagger(0, 0)}
              exiting={FadeOut.duration(150)}
              layout={LinearTransition}
              style={styles.row}
            >
              <AppIcon app={app} size={36} />
              <View style={styles.flex}>
                <AppName app={app} variant="body1_m_16" color="common-white" />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${app.name || "앱"} 삭제`}
                onPress={() => remove(app.id)}
                style={styles.remove}
              >
                <Text variant="body1_m_16" color="gray-300">
                  삭제
                </Text>
              </Pressable>
            </Animated.View>
          ))}
        </Animated.View>

        <AppPicker
          visible={pickerOpen}
          picked={selected}
          onClose={() => setPickerOpen(false)}
          onPick={add}
        />
      </Screen>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  add: {
    height: 56,
    marginTop: tokens.spacing[32],
    marginBottom: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[16],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-800"],
  },
  list: { gap: tokens.spacing[4] },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
    paddingVertical: tokens.spacing[8],
    paddingHorizontal: tokens.spacing[2],
  },
  remove: {
    height: 40,
    justifyContent: "center",
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.palette["gray-800"],
  },
});
