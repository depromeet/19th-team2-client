import { tokens } from "@team2/shared";
import { Icon } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { DetailNav, NavIconButton } from "@/components/DetailNav";
import { enterStagger } from "@/components/motion";
import { PageHeading } from "@/components/PageHeading";
import { SwipeToDelete } from "@/components/SwipeToDelete";
import { Toast, useToast } from "@/components/Toast";
import { track } from "@/features/analytics/analytics";
import { AppCard } from "@/features/app-limit/AppCard";
import { addedMessage, appLabel, removedMessage } from "@/features/app-limit/appLabel";
import { sortApps } from "@/features/app-limit/sortApps";
import { AppPicker } from "@/features/screen-time/AppPicker";
import { requestAccess, useScreenTimeAccess } from "@/features/screen-time/access";
import { screenTimeMode } from "@/features/screen-time/screenTime";
import type { TrackedApp } from "@/features/screen-time/types";
import { useTodayUsage } from "@/features/screen-time/useTodayUsage";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 3.3.3 앱 관리 (홈 "더보기", 마이 > 앱 관리에서 들어온다) */
export default function AppsScreen() {
  const { registeredApps, limits, registerApps, removeLimit } = useSettings();
  const usage = useTodayUsage();
  const toast = useToast();
  const [pickerOpen, setPickerOpen] = useState(false);
  const { allowed } = useScreenTimeAccess();
  const minutes = Object.fromEntries(
    Object.entries(usage.byApp).map(([id, record]) => [id, record.minutes]),
  );
  const apps = sortApps(registeredApps, limits, minutes);

  const openPicker = async () => {
    track("button_click", { button_name: "add_app" });
    if (allowed !== false || (await requestAccess())) setPickerOpen(true);
  };
  const add = (picked: TrackedApp[]) => {
    setPickerOpen(false);
    registerApps(picked);
    track("setting_save", {
      setting_name: "app_add",
      ...(screenTimeMode === "ios" ? {} : { added_app_count: picked.length }),
    });
    toast.show({ icon: "check-circle", text: addedMessage(picked) });
  };
  const remove = (app: TrackedApp) => {
    // 3.3.3.1.1 관리 앱은 늘 하나 이상 있어야 한다
    if (registeredApps.length <= 1) {
      toast.show({ icon: "alert", text: "최소 1개의 앱을 등록해야 해요" });
      return;
    }
    removeLimit(app.id, usage.byApp[app.id]);
    track("setting_save", { setting_name: "app_delete" });
    toast.show({ icon: "delete", text: removedMessage(app) });
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav
        title="앱 관리"
        onBack={() => (router.canGoBack() ? router.back() : router.navigate("/dashboard"))}
        right={
          <NavIconButton accessibilityLabel="앱 추가" onPress={openPicker}>
            <Icon name="plus" color="gray-700" />
          </NavIconButton>
        }
      />
      <ScrollView contentContainerStyle={styles.container}>
        <PageHeading
          title="관리 중인 앱을 확인해 보세요"
          description="앱을 선택하면 알림 주기를 변경할 수 있어요"
          descriptionColor="gray-600"
        />
        <View style={styles.cards}>
          {apps.map((app, i) => {
            const limit = limits[app.id];
            if (!limit) return null;
            return (
              <Animated.View
                key={app.id}
                entering={enterStagger(i)}
                exiting={FadeOut.duration(150)}
                layout={LinearTransition.duration(220)}
              >
                <SwipeToDelete
                  name={appLabel(app)}
                  onDelete={() => remove(app)}
                  gap={tokens.spacing[8]}
                  buttonStyle={styles.delete}
                >
                  <AppCard
                    app={app}
                    usage={usage.byApp[app.id] ?? { minutes: 0, cost: 0 }}
                    intervalMinutes={limit.intervalMinutes}
                    onPress={() => {
                      track("button_click", { button_name: "app_detail" });
                      router.push({ pathname: "/app-limit/[id]", params: { id: app.id } });
                    }}
                  />
                </SwipeToDelete>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>
      <AppPicker
        visible={pickerOpen}
        picked={registeredApps}
        onClose={() => setPickerOpen(false)}
        onPick={add}
      />
      <Toast message={toast.message} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  container: {
    gap: tokens.spacing[32],
    paddingTop: tokens.spacing[24],
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingBottom: tokens.spacing["bottom-margin"],
  },
  cards: { gap: tokens.spacing[16] },
  delete: { width: 67, height: 101, borderRadius: tokens.radius[20] },
});
