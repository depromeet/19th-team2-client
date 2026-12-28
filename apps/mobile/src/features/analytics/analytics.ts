import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { TurboModuleRegistry } from "react-native";
import type { MissionType } from "@/features/mock/data";

type Analytics = typeof import("@react-native-firebase/analytics");

// @react-native-firebase는 불러오기만 해도 네이티브 모듈을 찾다가 없으면 예외를 던진다.
// Expo Go나 Firebase 설정 파일 없이 만든 빌드(app.config.ts)에서는 불러오지 않고 아무것도 보내지 않는다.
const available =
  Constants.expoConfig?.extra?.analyticsEnabled === true &&
  TurboModuleRegistry.get("NativeRNFBTurboApp") != null &&
  TurboModuleRegistry.get("NativeRNFBTurboAnalytics") != null;
const firebase: Analytics | null = available ? require("@react-native-firebase/analytics") : null;

const OFF_KEY = "pauz.analytics.off.v1";

/** 이용 통계를 보내는 빌드인지. 보내지 않는 빌드에서는 끄는 스위치도 보이지 않는다 */
export const analyticsAvailable = firebase !== null;

/** 마이 > 이용 통계 수집. 끈 적이 없으면 켜져 있다 */
export async function isCollecting(): Promise<boolean> {
  return (await AsyncStorage.getItem(OFF_KEY).catch(() => null)) === null;
}

/** Firebase가 이 값을 기기에 기억해서, 앱을 다시 켜도 끈 채로 시작한다 */
export async function setCollecting(on: boolean): Promise<void> {
  if (!firebase) return;
  await firebase.setAnalyticsCollectionEnabled(firebase.getAnalytics(), on);
  if (on) await AsyncStorage.removeItem(OFF_KEY);
  else await AsyncStorage.setItem(OFF_KEY, "1");
}

export type ScreenName =
  | "login"
  | "onboarding_permission"
  | "onboarding_app_selection"
  | "onboarding_hourly_wage"
  | "onboarding_complete"
  | "home"
  | "app_management"
  | "app_notification_settings"
  | "mission_home"
  | "mission_progress"
  | "mypage"
  | "mypage_hourly_wage"
  | "permission_settings";

export type SheetName =
  | "mission_detail"
  | "mission_intro"
  | "mission_load_error"
  | "mission_result";
type ModalName = "screen_time_required" | "camera_permission_required";

export type MissionInfo = {
  mission_mode: "preview" | "actual";
  mission_type:
    | "singing_bowl"
    | "cat_petting"
    | "bubble_wrap"
    | "tree_decorating"
    | "v_sign"
    | "rest_10s";
};

type SettingSave =
  | { setting_name: "hourly_wage" }
  // 고른 앱의 수는 iOS 스크린타임에서 얻은 정보라 Android에서만 넣는다
  | { setting_name: "app_selection"; selected_app_count?: number }
  | { setting_name: "app_add"; added_app_count?: number }
  | { setting_name: "app_delete" }
  | {
      setting_name: "notification_interval";
      previous_interval_minutes: number;
      new_interval_minutes: number;
    };

/**
 * GA 이벤트와 파라미터 (노션 "GA" 문서).
 * 어떤 앱을 관리하고 얼마나 썼는지, 시급이 얼마인지는 보내지 않는다. 스토어 설명과 처리방침에 그렇게 적었다.
 */
type Events = {
  button_click: {
    button_name: string;
    sheet_name?: SheetName;
    modal_name?: ModalName;
  } & Partial<MissionInfo>;
  onboarding_start: Record<string, never>;
  onboarding_complete: Record<string, never>;
  mission_start: MissionInfo;
  mission_complete: MissionInfo;
  mission_exit: MissionInfo;
  bottom_sheet_view: { sheet_name: SheetName } & MissionInfo;
  permission_result: {
    permission_type: "screen_time" | "notification" | "camera";
    result: "granted" | "denied";
  };
  setting_save: SettingSave;
  mission_notification_trigger: {
    notification_type: "mission";
    notification_id: string;
    interval_minutes: number;
  };
  mission_notification_open: { notification_type: "mission"; notification_id?: string };
  app_error: {
    error_type:
      | "login_failed"
      | "onboarding_save_failed"
      | "mission_load_failed"
      | "home_refresh_failed";
  } & Partial<MissionInfo>;
};

const missionNames = {
  singing: "singing_bowl",
  cat: "cat_petting",
  pop: "bubble_wrap",
  tree: "tree_decorating",
  v: "v_sign",
  rest: "rest_10s",
} as const satisfies Record<MissionType, MissionInfo["mission_type"]>;

export const missionInfo = (type: MissionType, preview: boolean): MissionInfo => ({
  mission_mode: preview ? "preview" : "actual",
  mission_type: missionNames[type],
});

function send(name: string, params: Record<string, unknown>) {
  // 개발 중 누른 것이 실제 사용자 기록에 섞이지 않게 로그로만 남긴다
  if (__DEV__) {
    console.log("[ga]", name, JSON.stringify(params));
    return;
  }
  if (!firebase) return;
  try {
    firebase.logEvent(firebase.getAnalytics(), name, params);
  } catch {
    // 기록을 못 남겨도 앱은 그대로 쓸 수 있어야 한다
  }
}

// 버튼·오류 이벤트에 어느 화면이었는지 붙이려고 지금 화면을 기억한다
let currentScreen: ScreenName | null = null;

/** 화면이 바뀌었다. 측정하지 않는 화면이면 null */
export function trackScreen(screen: ScreenName | null) {
  currentScreen = screen;
  if (screen) send("screen_view", { screen_name: screen, screen_class: screen });
}

/** 이벤트를 보낸다. 화면 이름은 지금 화면으로 채우고, 다르면 screen으로 정한다 (null이면 넣지 않는다) */
export function track<Name extends keyof Events>(
  name: Name,
  params: Events[Name],
  screen: ScreenName | null = currentScreen,
) {
  send(name, { ...(screen ? { screen_name: screen } : {}), ...params });
}
