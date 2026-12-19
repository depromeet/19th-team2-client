import * as Notifications from "expo-notifications";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState, Linking } from "react-native";
import {
  getAuthorization,
  requestAuthorization,
  screenTimeMode,
} from "@/features/screen-time/screenTime";

export type PermissionId = "screenTime" | "notifications";

export type Permission = {
  id: PermissionId;
  title: string;
  description: string;
  required: boolean;
  granted: boolean;
};

const definitions: Omit<Permission, "granted">[] = [
  {
    id: "screenTime",
    title: "사용 시간 접근",
    description: "선택한 앱의 사용 시간을 확인해요.",
    required: true,
  },
  {
    id: "notifications",
    title: "알림",
    description: "사용 시간과 미션을 알림으로 안내해요.",
    required: true,
  },
];

// 목업(Expo Go)에는 스크린타임이 없어 예시 상태를 보여 준다
const mockGranted: Record<PermissionId, boolean> = {
  screenTime: true,
  notifications: true,
};

async function readGranted(): Promise<Record<PermissionId, boolean>> {
  if (screenTimeMode === "mock") return mockGranted;
  const notifications = (await Notifications.getPermissionsAsync()).granted;
  return { screenTime: getAuthorization() === "granted", notifications };
}

/** 3.4 권한 상태. 화면에 들어오거나 시스템 설정에서 돌아오면 다시 읽는다 */
export function usePermissions() {
  const [granted, setGranted] = useState(mockGranted);
  const refresh = useCallback(() => {
    readGranted()
      .then(setGranted)
      .catch(() => {});
  }, []);

  useFocusEffect(refresh);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  const permissions: Permission[] = definitions.map((p) => ({ ...p, granted: granted[p.id] }));
  return {
    permissions,
    /** 마이 메인 "권한 관리" 값: 필수 권한이 모두 허용됐는지 */
    allRequiredGranted: permissions.every((p) => !p.required || p.granted),
  };
}

/** 권한을 바꾸러 간다. Android 사용 정보 접근은 앱 설정이 아니라 별도 화면에 있다 */
export function openPermissionSettings(id: PermissionId) {
  if (id === "screenTime" && screenTimeMode !== "mock") {
    requestAuthorization();
    return;
  }
  Linking.openSettings();
}
