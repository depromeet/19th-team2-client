import { Redirect, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { openMission, pickMission } from "@/features/mission/MissionShell";
import { useSettings } from "@/features/settings/SettingsProvider";

/**
 * 미션 알림을 누르면 들어오는 곳 (Android 딥링크, iOS 알림 응답).
 * 켜 둔 미션 중 하나를 골라 이 자리를 바꾼다. 켜 둔 미션이 없으면 홈으로 간다 (2.1.5).
 */
export default function MissionStartScreen() {
  const { app } = useLocalSearchParams<{ app?: string }>();
  const { enabledMissions } = useSettings();
  const [type] = useState(() => pickMission(enabledMissions));

  useEffect(() => {
    if (type) openMission(type, { app, replace: true });
  }, [type, app]);

  return type ? null : <Redirect href="/dashboard" />;
}
