import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";
import { ActionButton } from "@/components/ActionButton";
import { AppIcon } from "@/components/AppIcon";
import { AppName } from "@/components/AppName";
import { enterStagger } from "@/components/motion";
import { PageHeading } from "@/components/PageHeading";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { SwipeToDelete } from "@/components/SwipeToDelete";
import { Toast, useToast } from "@/components/Toast";
import { track } from "@/features/analytics/analytics";
import { appLabel, removedMessage } from "@/features/app-limit/appLabel";
import { OnboardingHeader } from "@/features/onboarding/OnboardingHeader";
import { rememberStep } from "@/features/onboarding/onboardingState";
import { AppPicker } from "@/features/screen-time/AppPicker";
import { requestAccess, useScreenTimeAccess } from "@/features/screen-time/access";
import { screenTimeMode } from "@/features/screen-time/screenTime";
import type { TrackedApp } from "@/features/screen-time/types";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 0.3 관리 앱 선택. 고르는 대로 등록해 두어 앱을 다시 켜도 목록이 남는다 */
export default function SelectAppsScreen() {
  const { registeredApps, registerApps, removeLimit } = useSettings();
  const [pickerOpen, setPickerOpen] = useState(false);
  const toast = useToast();
  const { allowed } = useScreenTimeAccess();
  const empty = registeredApps.length === 0;

  useEffect(() => {
    rememberStep("/select-apps");
  }, []);

  const openPicker = async () => {
    track("button_click", { button_name: "add_app" });
    if (allowed !== false || (await requestAccess())) setPickerOpen(true);
  };
  const add = (apps: TrackedApp[]) => {
    registerApps(apps);
    setPickerOpen(false);
  };
  const next = () => {
    track("button_click", { button_name: "next" });
    if (!empty) {
      track("setting_save", {
        setting_name: "app_selection",
        ...(screenTimeMode === "ios" ? {} : { selected_app_count: registeredApps.length }),
      });
    }
    router.push("/hourly-wage");
  };
  const remove = (app: TrackedApp) => {
    removeLimit(app.id);
    toast.show({ icon: "delete", text: removedMessage(app) });
  };

  return (
    <View style={styles.flex}>
      <Screen
        header={<OnboardingHeader step={1} previous="/permissions" />}
        footer={<ActionButton label="다음" disabled={empty && allowed !== false} onPress={next} />}
        scroll
      >
        <PageHeading
          title="관리할 앱을 추가해 주세요"
          description="등록한 앱은 기본 1시간마다 알림을 보내요"
        />
        <View style={styles.content}>
          {empty ? null : (
            <Animated.View layout={LinearTransition} style={styles.list}>
              {registeredApps.map((app) => (
                <Animated.View
                  key={app.id}
                  entering={enterStagger(0, 0)}
                  exiting={FadeOut.duration(150)}
                  layout={LinearTransition}
                >
                  <SwipeToDelete
                    name={appLabel(app)}
                    onDelete={() => remove(app)}
                    gap={tokens.spacing[4]}
                    buttonStyle={styles.delete}
                  >
                    <View style={styles.row}>
                      <AppIcon app={app} size={28} />
                      <View style={styles.flex}>
                        <AppName app={app} variant="body1_m_16" color="gray-700" />
                      </View>
                    </View>
                  </SwipeToDelete>
                </Animated.View>
              ))}
            </Animated.View>
          )}
          <PressableScale accessibilityRole="button" onPress={openPicker} style={styles.add}>
            <Icon name="plus" size={20} color="gray-700" />
            <Text variant="body1_m_14" color="gray-700">
              앱 추가하기
            </Text>
          </PressableScale>
        </View>

        <AppPicker
          visible={pickerOpen}
          picked={registeredApps}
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
  content: { gap: tokens.spacing[12], marginTop: tokens.spacing[32] },
  list: {
    gap: tokens.spacing[6],
    paddingVertical: tokens.spacing[4],
    paddingHorizontal: tokens.spacing[8],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["common-white"],
  },
  row: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[12],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["common-white"],
  },
  delete: { width: 60, height: 60, borderRadius: tokens.radius[16] },
  add: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing[8],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["common-white"],
  },
});
