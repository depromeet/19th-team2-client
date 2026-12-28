import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePathname } from "expo-router";
import { useEffect } from "react";
import { AppState } from "react-native";
import { type ScreenName, track, trackScreen } from "@/features/analytics/analytics";
import { takeSentNotifications } from "@/features/screen-time/screenTime";

const screens: Record<string, ScreenName> = {
  "/login": "login",
  "/permissions": "onboarding_permission",
  "/select-apps": "onboarding_app_selection",
  "/hourly-wage": "onboarding_hourly_wage",
  "/done": "onboarding_complete",
  "/dashboard": "home",
  "/apps": "app_management",
  "/missions": "mission_home",
  "/my": "mypage",
  "/my/wage": "mypage_hourly_wage",
  "/my/permissions": "permission_settings",
};

const screenOf = (pathname: string): ScreenName | null =>
  pathname.startsWith("/app-limit/") ? "app_notification_settings" : (screens[pathname] ?? null);

/** 루트에 한 번 둔다. 화면이 바뀔 때와, 앱이 닫힌 사이 나간 미션 알림을 기록한다 */
export function AnalyticsBridge() {
  const pathname = usePathname();

  useEffect(() => {
    // 미션은 시작 안내를 지나 실제로 시작할 때 MissionShell이 기록한다
    if (!pathname.startsWith("/mission/")) trackScreen(screenOf(pathname));
  }, [pathname]);

  useEffect(() => {
    const flush = () => {
      for (const { id, intervalMinutes } of takeSentNotifications()) {
        track(
          "mission_notification_trigger",
          {
            notification_type: "mission",
            notification_id: id,
            interval_minutes: intervalMinutes,
          },
          null,
        );
      }
    };
    flush();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") flush();
    });
    return () => subscription.remove();
  }, []);

  return null;
}

const STARTED_KEY = "pauz.analytics.onboarding-started.v1";

/** 로그인 화면이 이 기기에서 처음 보였을 때 한 번만 기록한다. 로그아웃하고 다시 와도 온보딩 시작이 아니다 */
export async function trackOnboardingStart() {
  const started = await AsyncStorage.getItem(STARTED_KEY).catch(() => null);
  if (started) return;
  track("onboarding_start", {}, "login");
  AsyncStorage.setItem(STARTED_KEY, "1").catch(() => {});
}
