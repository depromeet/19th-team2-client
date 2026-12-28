import type { IconName } from "@team2/ui";
import { Camera } from "expo-camera";
import * as Notifications from "expo-notifications";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState, Linking } from "react-native";
import { track } from "@/features/analytics/analytics";
import {
  getAuthorization,
  requestAuthorization,
  screenTimeMode,
} from "@/features/screen-time/screenTime";

export type PermissionId = "screenTime" | "notifications" | "camera";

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
  camera: {
    icon: "camera-solid",
    title: "카메라 (선택)",
    description: "미션 진행 중 사용자의 움직임을 인식해요.",
  },
};

// 목업(Expo Go)에는 스크린타임이 없어 예시 상태를 보여 준다
const mockGranted: Record<PermissionId, boolean> = {
  screenTime: true,
  notifications: true,
  camera: false,
};

async function readGranted(): Promise<Record<PermissionId, boolean>> {
  const camera = (await Camera.getCameraPermissionsAsync()).granted;
  if (screenTimeMode === "mock") return { ...mockGranted, camera };
  const notifications = (await Notifications.getPermissionsAsync()).granted;
  return { screenTime: getAuthorization() === "granted", notifications, camera };
}

const analyticsNames = {
  screenTime: "screen_time",
  notifications: "notification",
  camera: "camera",
} as const;
// 바꾸러 보낸 권한. 설정에서 돌아왔을 때 결과를 한 번 기록한다
let asked: PermissionId | null = null;

/** 3.4 권한 상태. 화면에 들어오거나 시스템 설정에서 돌아오면 다시 읽는다 */
export function usePermissions() {
  const [granted, setGranted] = useState(mockGranted);
  const refresh = useCallback(() => {
    readGranted()
      .then((next) => {
        setGranted(next);
        if (!asked) return;
        track(
          "permission_result",
          { permission_type: analyticsNames[asked], result: next[asked] ? "granted" : "denied" },
          "permission_settings",
        );
        asked = null;
      })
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
    {
      id: "camera",
      ...permissionInfo.camera,
      required: false,
      granted: granted.camera,
    },
  ];
  return permissions;
}

/** 권한을 바꾸러 간다. 카메라는 온보딩에서 묻지 않아, 아직 묻지 않았으면 시스템 팝업을 띄운다. Android 사용 정보 접근은 앱 설정이 아니라 별도 화면에 있다 */
export async function openPermissionSettings(id: PermissionId) {
  asked = id;
  if (id === "screenTime" && screenTimeMode !== "mock") {
    requestAuthorization();
    return;
  }
  if (id === "camera") {
    const { status } = await Camera.getCameraPermissionsAsync();
    if (status === "undetermined") {
      await Camera.requestCameraPermissionsAsync();
      return;
    }
  }
  await Linking.openSettings();
}
