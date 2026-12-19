import type { IconName } from "@team2/ui";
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

type PermissionInfo = { icon: IconName; title: string; description: string };

export type Permission = PermissionInfo & { id: PermissionId; required: boolean; granted: boolean };

/** 온보딩 권한 안내와 마이 > 권한 관리가 같은 문구를 쓴다 */
export const permissionInfo: Record<PermissionId, PermissionInfo> = {
  screenTime: {
    icon: "alarm-solid",
    title: "사용 시간 접근 (필수)",
    description: "선택한 앱의 사용 시간을 확인해요.",
  },
  notifications: {
    icon: "bell-fill",
    title: "알림 (선택)",
    description: "사용 시간에 맞춰 알림을 보내드려요.",
  },
};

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

  const permissions: Permission[] = [
    {
      id: "screenTime",
      ...permissionInfo.screenTime,
      required: true,
      granted: granted.screenTime,
    },
    {
      id: "notifications",
      ...permissionInfo.notifications,
      required: false,
      granted: granted.notifications,
    },
  ];
  return permissions;
}

/** 권한을 바꾸러 간다. Android 사용 정보 접근은 앱 설정이 아니라 별도 화면에 있다 */
export function openPermissionSettings(id: PermissionId) {
  if (id === "screenTime" && screenTimeMode !== "mock") {
    requestAuthorization();
    return;
  }
  Linking.openSettings();
}
