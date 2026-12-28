import { costOf, formatDuration, formatWon } from "@team2/shared";
import { requireOptionalNativeModule } from "expo";
import * as Device from "expo-device";
import * as Linking from "expo-linking";
import { Platform } from "react-native";
import type DeviceActivity from "react-native-device-activity";
import {
  minutesFromEventName,
  notifyThresholds,
  startOfDay,
  thresholdEventName,
  usageThresholds,
} from "@/features/screen-time/schedule";
import type { Authorization, TrackedApp } from "@/features/screen-time/types";
import type { AppLimit } from "@/features/settings/SettingsProvider";
import {
  type InstalledApp,
  PauzScreenTime,
  type SentNotification,
} from "@/modules/pauz-screen-time";

type DeviceActivityApi = typeof DeviceActivity;

// react-native-device-activity는 불러오기만 해도 네이티브 뷰를 찾는다. Expo Go에서 죽지 않도록 모듈이 있을 때만 불러온다.
// 시뮬레이터에서는 스크린타임 권한(Family Controls)을 받을 수 없어 mock으로 돈다.
const ios: DeviceActivityApi | null =
  Platform.OS === "ios" &&
  Device.isDevice &&
  PauzScreenTime &&
  requireOptionalNativeModule("ReactNativeDeviceActivity")
    ? require("react-native-device-activity")
    : null;

/**
 * 스크린타임을 어디서 읽는지.
 * - android: 로컬 모듈(UsageStatsManager)
 * - ios: react-native-device-activity + 로컬 모듈(앱 선택 나누기·이름 표시)
 * - mock: Expo Go처럼 네이티브 모듈이 없는 곳. features/mock 데이터로 동작한다
 */
export const screenTimeMode: "android" | "ios" | "mock" =
  Platform.OS === "android" && PauzScreenTime ? "android" : ios ? "ios" : "mock";

const ACTIVITY_PREFIX = "pauz-";
// react-native-device-activity가 이벤트 키를 "_"로 나눠 읽어서 활동 이름에 "_"를 쓰면 안 된다
const activityName = (appId: string) => `${ACTIVITY_PREFIX}${appId.replaceAll("_", "-")}`;

export function getAuthorization(): Authorization {
  if (screenTimeMode === "android") {
    return PauzScreenTime?.hasUsageAccess() ? "granted" : "notDetermined";
  }
  if (ios) {
    const status = ios.getAuthorizationStatus();
    if (status === ios.AuthorizationStatus.approved) return "granted";
    if (status === ios.AuthorizationStatus.denied) return "denied";
  }
  return "notDetermined";
}

/**
 * 0.3.2 스크린타임 권한 요청.
 * iOS는 시스템 팝업을 띄우고 결과를 돌려준다. Android는 팝업이 없어 설정 화면을 열고,
 * 결과는 앱으로 돌아왔을 때 getAuthorization()으로 다시 확인한다 (0.3.1 복귀 시 재확인).
 */
export async function requestAuthorization(): Promise<Authorization> {
  if (screenTimeMode === "android") {
    PauzScreenTime?.openUsageAccessSettings();
    return getAuthorization();
  }
  if (ios) {
    try {
      await ios.requestAuthorization("individual");
    } catch {
      // 사용자가 거부해도 예외가 난다. 상태로 판단한다
    }
  }
  return getAuthorization();
}

/** Android 관리 앱 선택 목록 (홈 화면에 뜨는 앱) */
export async function getInstalledApps(): Promise<TrackedApp[]> {
  if (screenTimeMode !== "android" || !PauzScreenTime) return [];
  const apps: InstalledApp[] = await PauzScreenTime.getInstalledApps();
  return apps.map((app) => ({ id: app.id, name: app.name, icon: app.icon || undefined }));
}

/** iOS 시스템 앱 선택 결과를 앱 하나씩으로 나눈다. 카테고리·웹사이트는 버린다 */
export function appsFromSelection(selection: string): TrackedApp[] {
  if (!PauzScreenTime) return [];
  return PauzScreenTime.splitSelection(selection).map((single) => ({
    id: `ios${Math.random().toString(36).slice(2, 10)}`,
    name: "",
    selection: single,
  }));
}

/** 앱별 오늘 사용 시간 (분). 오늘 등록한 앱도 자정부터 쓴 시간을 모두 센다 */
export function getTodayUsage(
  apps: TrackedApp[],
  limits: Record<string, AppLimit>,
  now = new Date(),
): Record<string, number> {
  const start = startOfDay(now);
  const ids = apps.flatMap((app) => (limits[app.id] ? [app.id] : []));
  const usage: Record<string, number> = Object.fromEntries(apps.map((app) => [app.id, 0]));

  if (screenTimeMode === "android" && PauzScreenTime && ids.length > 0) {
    const minutes = PauzScreenTime.getUsageMinutes(
      ids,
      ids.map(() => start.getTime()),
    );
    for (const id of ids) usage[id] = Math.floor(minutes[id] ?? 0);
  }

  if (ios) {
    for (const id of ids) {
      // 오늘 울린 "N분 사용" 이벤트 중 가장 큰 N이 오늘 사용 시간이다
      usage[id] = ios
        .getEvents(activityName(id))
        .filter((e) => e.callbackName === "eventDidReachThreshold" && e.lastCalledAt >= start)
        .reduce((max, e) => Math.max(max, minutesFromEventName(e.eventName)), 0);
    }
  }
  return usage;
}

/**
 * 어제 같은 시각까지의 사용 시간 (분). 어제부터 관리하던 앱이 없으면 null (1.1.4).
 * 오늘 사용 시간과 견줄 수 있게, 오늘 등록한 앱도 어제 쓴 시간을 함께 센다.
 * iOS는 이벤트가 오늘 것으로 덮여 어제 기록이 남지 않는다.
 */
export function getYesterdayUsage(
  apps: TrackedApp[],
  limits: Record<string, AppLimit>,
  now = new Date(),
): number | null {
  if (screenTimeMode !== "android" || !PauzScreenTime) return null;
  const until = new Date(now);
  until.setDate(until.getDate() - 1);
  const dayStart = startOfDay(now, 1).getTime();
  const ids = apps.flatMap((app) => (limits[app.id] ? [app.id] : []));
  if (!ids.some((id) => (limits[id]?.registeredAt ?? 0) < until.getTime())) return null;
  // 네이티브는 "그때부터 지금까지"만 잴 수 있어, 두 구간의 차이로 어제 같은 시각까지를 구한다
  const sinceStart = PauzScreenTime.getUsageMinutes(
    ids,
    ids.map(() => dayStart),
  );
  const sinceUntil = PauzScreenTime.getUsageMinutes(
    ids,
    ids.map(() => until.getTime()),
  );
  return ids.reduce((sum, id) => sum + (sinceStart[id] ?? 0) - (sinceUntil[id] ?? 0), 0);
}

type MonitoringInput = {
  apps: TrackedApp[];
  limits: Record<string, AppLimit>;
  hourlyWage: number;
  /** 알림 문구 (missionMessage) */
  message: string;
};

/** iOS 확장이 사용 시간 N분에 도달하면 보내는 미션 알림 */
function configureMissionNotification(
  api: DeviceActivityApi,
  appId: string,
  minutes: number,
  hourlyWage: number,
  message: string,
  neverTriggerBefore: Date,
) {
  api.configureActions({
    activityName: activityName(appId),
    callbackName: "eventDidReachThreshold",
    eventName: thresholdEventName(minutes),
    actions: [
      {
        type: "sendNotification",
        neverTriggerBefore,
        payload: {
          title: formatWon(costOf(minutes, hourlyWage), { signed: true }),
          // iOS는 앱 이름을 알 수 없어 넣지 않는다
          body: `${formatDuration(minutes)} · ${message}`,
          sound: "default",
          // 확장이 보내는 것은 로컬 알림이라 expo-notifications가 userInfo를 그대로 data로 준다
          // (userInfo.body를 data로 읽는 것은 원격 푸시뿐이다)
          userInfo: { type: "mission", appId },
        },
      },
    ],
  });
}

/** 4.1 알림 주기 감시를 지금 설정에 맞춘다. 등록 해제한 앱은 감시하지 않는다 */
export async function syncMonitoring({ apps, limits, hourlyWage, message }: MonitoringInput) {
  if (getAuthorization() !== "granted") {
    // 사용 정보 접근을 끄면 감시 서비스는 아무것도 못 읽으면서 상태 알림만 남는다
    if (screenTimeMode === "android") PauzScreenTime?.stopMonitoring();
    return;
  }
  const watched = apps.filter((app) => limits[app.id]);

  if (screenTimeMode === "android" && PauzScreenTime) {
    if (watched.length === 0) {
      PauzScreenTime.stopMonitoring();
      return;
    }
    PauzScreenTime.startMonitoring(
      JSON.stringify({
        hourlyWage,
        // {money}·{duration}·{app}은 네이티브가 알림을 보낼 때 채운다
        title: "-{money}",
        body: `{app} {duration} · ${message}`,
        apps: watched.map((app) => {
          const limit = limits[app.id] as AppLimit;
          return {
            id: app.id,
            name: app.name,
            intervalMinutes: limit.intervalMinutes,
            url: Linking.createURL("/mission/start", { queryParams: { app: app.id } }),
          };
        }),
      }),
    );
    return;
  }

  if (!ios) return;
  // iOS는 앱이 꺼져도 감시가 이어진다. 다시 걸면 지난 이벤트가 한꺼번에 울리고, 그사이 닿은 알림 하나를 놓칠 수 있어
  // 설정이 그대로면 건드리지 않는다
  const signature = JSON.stringify([
    MONITOR_VERSION,
    hourlyWage,
    message,
    watched.map((app) => [app.id, app.selection, limits[app.id]?.intervalMinutes]),
  ]);
  const running = new Set(ios.getActivities());
  const allRunning = watched.every((app) => !app.selection || running.has(activityName(app.id)));
  if (allRunning && ios.userDefaultsGet<string>(SIGNATURE_KEY) === signature) return;

  const wanted = new Set(watched.map((app) => activityName(app.id)));
  const stale = ios
    .getActivities()
    .filter((name) => name.startsWith(ACTIVITY_PREFIX) && !wanted.has(name));
  if (stale.length > 0) {
    ios.stopMonitoring(stale);
    for (const name of stale) ios.cleanUpAfterActivity(name);
  }

  // 감시를 다시 걸면 이미 지난 사용 시간 이벤트가 한꺼번에 울린다. 그때 지난 알림까지 보내지 않도록 잠깐 막는다
  const neverTriggerBefore = new Date(Date.now() + 60_000);
  for (const app of watched) {
    const limit = limits[app.id] as AppLimit;
    if (!app.selection) continue;
    const name = activityName(app.id);
    // 알림 주기를 바꾸면 이전 주기의 알림 설정이 남아 계속 울린다. 새로 넣기 전에 비운다
    ios.userDefaultsClearWithPrefix(`actions_for_${name}_`);
    for (const minutes of notifyThresholds(limit.intervalMinutes)) {
      configureMissionNotification(ios, app.id, minutes, hourlyWage, message, neverTriggerBefore);
    }
    await ios.startMonitoring(
      name,
      {
        intervalStart: { hour: 0, minute: 0 },
        intervalEnd: { hour: 23, minute: 59 },
        repeats: true,
      },
      usageThresholds(limit.intervalMinutes).map((minutes) => ({
        eventName: thresholdEventName(minutes),
        familyActivitySelection: app.selection as string,
        threshold: { hour: Math.floor(minutes / 60), minute: minutes % 60 },
        // 감시를 시작하기 전에 오늘 쓴 시간도 센다
        includesPastActivity: true,
      })),
    );
  }
  ios.userDefaultsSet(SIGNATURE_KEY, signature);
}

/**
 * 앱이 닫힌 사이 나간 미션 알림을 꺼내고 비운다 (GA용).
 * Android만 된다. iOS 스크린타임에서 얻은 정보는 외부 분석 도구에 넘길 수 없다 (Apple 개발자 약관 3.3.3(P)).
 */
export function takeSentNotifications(): SentNotification[] {
  if (screenTimeMode !== "android" || !PauzScreenTime) return [];
  try {
    return PauzScreenTime.takeSentNotifications();
  } catch {
    return [];
  }
}

const SIGNATURE_KEY = "pauz-monitor-signature";
// 기기에 저장해 두는 알림 설정의 모양이 바뀌면 올린다. 설정이 그대로인 사용자도 앱을 업데이트하면 다시 걸린다
const MONITOR_VERSION = 2;
