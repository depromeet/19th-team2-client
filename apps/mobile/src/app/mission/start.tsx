import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { track } from "@/features/analytics/analytics";
import { openMission, pickMission } from "@/features/mission/MissionShell";
import { isOnboarded } from "@/features/onboarding/onboardingState";
import { useSettings } from "@/features/settings/SettingsProvider";

/**
 * 미션 알림을 누르면 들어오는 곳 (Android 딥링크, iOS 알림 응답).
 * 전체 미션 중 직전에 한 것을 뺀 하나를 골라 이 자리를 바꾼다 (2.1.3).
 */
export default function MissionStartScreen() {
  // nid: 알림 번호. 보낸 기록과 이어 보는 데만 쓴다 (GA notification_id)
  const { app, nid } = useLocalSearchParams<{ app?: string; nid?: string }>();
  const { loaded, lastMission } = useSettings();

  useEffect(() => {
    track(
      "mission_notification_open",
      { notification_type: "mission", ...(nid ? { notification_id: nid } : {}) },
      null,
    );
  }, [nid]);

  useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    isOnboarded().then((onboarded) => {
      if (cancelled) return;
      // 로그아웃하면 온보딩 완료 표시가 지워진다. 남아 있던 알림으로는 미션에 들어올 수 없다 (4.1.1)
      if (onboarded) openMission(pickMission(lastMission), { app, replace: true });
      else router.replace("/splash");
    });
    return () => {
      cancelled = true;
    };
  }, [loaded, lastMission, app]);

  return null;
}
