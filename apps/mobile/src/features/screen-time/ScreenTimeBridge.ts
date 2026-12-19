import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";
import { AppState } from "react-native";
import { missionMessage } from "@/features/screen-time/missionMessage";
import { screenTimeMode, syncMonitoring } from "@/features/screen-time/screenTime";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 루트에 한 번 둔다. 네이티브 감시를 맞추고 알림 탭을 미션으로 잇는다 */
export function ScreenTimeBridge() {
  useScreenTimeSync();
  useMissionNotificationTap();
  return null;
}

/** 등록 앱·알림 설정·시급·알림 문구가 바뀌면 네이티브 감시를 다시 맞춘다 (4.1) */
export function useScreenTimeSync() {
  const { registeredApps, limits, hourlyWage, nickname, enabledMissions, loaded } = useSettings();
  const message = missionMessage(nickname, Object.values(enabledMissions).some(Boolean));

  useEffect(() => {
    if (screenTimeMode === "mock" || !loaded) return;
    const sync = () => {
      syncMonitoring({ apps: registeredApps, limits, hourlyWage, message }).catch(() => {});
    };
    sync();
    // Android는 시스템이 감시 서비스를 멈췄거나 권한을 다시 켰을 수 있어, 앱으로 돌아올 때마다 맞춘다.
    // iOS는 시스템이 감시를 이어 가므로 설정이 바뀔 때만 다시 건다
    if (screenTimeMode !== "android") return;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") sync();
    });
    return () => subscription.remove();
  }, [registeredApps, limits, hourlyWage, message, loaded]);
}

type MissionData = { type?: unknown; appId?: unknown };

/**
 * iOS 미션 알림을 누르면 미션을 연다. (Android 알림은 /mission/start 딥링크로 바로 열린다)
 * 앱이 꺼져 있다가 알림으로 켜진 경우도 처리한다.
 */
export function useMissionNotificationTap() {
  useEffect(() => {
    if (screenTimeMode !== "ios") return;
    let handled: string | null = null;
    const open = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const { identifier, content } = response.notification.request;
      const data = content.data as MissionData | undefined;
      if (data?.type !== "mission" || typeof data.appId !== "string") return;
      // 앱을 켠 알림은 시작 시 조회와 리스너 양쪽으로 올 수 있고, 지우지 않으면 다음 실행 때 또 열린다
      if (identifier === handled) return;
      handled = identifier;
      Notifications.clearLastNotificationResponseAsync().catch(() => {});
      router.push({ pathname: "/mission/start", params: { app: data.appId } });
    };
    Notifications.getLastNotificationResponseAsync().then(open);
    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, []);
}
