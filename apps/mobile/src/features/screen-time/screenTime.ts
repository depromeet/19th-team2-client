import { costOf, formatDuration, formatWon } from "@team2/shared";
import { requireOptionalNativeModule } from "expo";
import * as Linking from "expo-linking";
import { Platform } from "react-native";
import type DeviceActivity from "react-native-device-activity";
import {
  measureStart,
  minutesFromEventName,
  notifyThresholds,
  QUIET_END_HOUR,
  thresholdEventName,
  usageThresholds,
} from "@/features/screen-time/schedule";
import type { Authorization, TrackedApp } from "@/features/screen-time/types";
import type { AppLimit } from "@/features/settings/SettingsProvider";
import { type InstalledApp, PauzScreenTime } from "@/modules/pauz-screen-time";

type DeviceActivityApi = typeof DeviceActivity;

// react-native-device-activity는 불러오기만 해도 네이티브 뷰를 찾는다. Expo Go에서 죽지 않도록 모듈이 있을 때만 불러온다.
const ios: DeviceActivityApi | null =
  Platform.OS === "ios" &&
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

/** 앱별 오늘 유효 사용 시간 (분). 고른 요일이 아니거나 쉬는 시간이면 0 (C.1) */
export function getTodayUsage(
  apps: TrackedApp[],
  limits: Record<string, AppLimit>,
  now = new Date(),
): Record<string, number> {
  const starts = apps.flatMap((app) => {
    const limit = limits[app.id];
    const start = limit ? measureStart(limit, now) : null;
    return start ? [{ id: app.id, start }] : [];
  });
  const usage: Record<string, number> = Object.fromEntries(apps.map((app) => [app.id, 0]));

  if (screenTimeMode === "android" && PauzScreenTime && starts.length > 0) {
    const minutes = PauzScreenTime.getUsageMinutes(
      starts.map((s) => s.id),
      starts.map((s) => s.start.getTime()),
    );
    for (const { id } of starts) usage[id] = Math.floor(minutes[id] ?? 0);
  }

  if (ios) {
    for (const { id, start } of starts) {
      // 오늘 울린 "N분 사용" 이벤트 중 가장 큰 N이 오늘 사용 시간이다
      usage[id] = ios
        .getEvents(activityName(id))
        .filter((e) => e.callbackName === "eventDidReachThreshold" && e.lastCalledAt >= start)
        .reduce((max, e) => Math.max(max, minutesFromEventName(e.eventName)), 0);
    }
  }
  return usage;
}

type MonitoringInput = {
  apps: TrackedApp[];
  limits: Record<string, AppLimit>;
  hourlyWage: number;
};

/** iOS 확장이 사용 시간 N분에 도달하면 보내는 미션 알림. 문구는 Figma 미션 알림(다이내믹 아일랜드)과 같다 */
function configureMissionNotification(
  api: DeviceActivityApi,
  appId: string,
  minutes: number,
  hourlyWage: number,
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
          title: `${formatWon(costOf(minutes, hourlyWage))}이 사라졌어요`,
          // iOS는 앱 이름을 알 수 없어 넣지 않는다
          body: `${formatDuration(minutes)} 경과. 잠깐 멈추고 미션을 해볼까요?`,
          sound: "default",
          // expo-notifications는 userInfo.body를 알림 data로 읽는다
          userInfo: { body: { type: "mission", appId } },
        },
      },
    ],
  });
}

/** 4.1 알림 주기 감시를 지금 설정에 맞춘다. 앱별 알림 OFF·삭제된 앱은 감시하지 않는다 */
export async function syncMonitoring({ apps, limits, hourlyWage }: MonitoringInput) {
  if (getAuthorization() !== "granted") {
    // 사용 정보 접근을 끄면 감시 서비스는 아무것도 못 읽으면서 상태 알림만 남는다
    if (screenTimeMode === "android") PauzScreenTime?.stopMonitoring();
    return;
  }
  const watched = apps.filter((app) => limits[app.id]?.enabled);

  if (screenTimeMode === "android" && PauzScreenTime) {
    if (watched.length === 0) {
      PauzScreenTime.stopMonitoring();
      return;
    }
    PauzScreenTime.startMonitoring(
      JSON.stringify({
        hourlyWage,
        // {money}·{duration}·{app}은 네이티브가 알림을 보낼 때 채운다
        title: "{money}이 사라졌어요",
        body: "{app} · {duration} 경과. 잠깐 멈추고 미션을 해볼까요?",
        apps: watched.map((app) => {
          const limit = limits[app.id] as AppLimit;
          return {
            id: app.id,
            name: app.name,
            intervalMinutes: limit.intervalMinutes,
            quietHours: limit.quietHours,
            days: limit.days,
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
    hourlyWage,
    watched.map((app) => [app.id, app.selection, limits[app.id]]),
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
  const soon = Date.now() + 60_000;
  for (const app of watched) {
    const limit = limits[app.id] as AppLimit;
    if (!app.selection) continue;
    const name = activityName(app.id);
    // "오늘은 받지 않기"를 누른 앱은 다시 걸어도 내일까지 막아 둔다
    const snoozedUntil = ios.userDefaultsGet<number>(snoozeKey(app.id)) ?? 0;
    const neverTriggerBefore = new Date(Math.max(soon, snoozedUntil));
    for (const minutes of notifyThresholds(limit.intervalMinutes)) {
      configureMissionNotification(ios, app.id, minutes, hourlyWage, neverTriggerBefore);
    }
    await ios.startMonitoring(
      name,
      {
        intervalStart: { hour: limit.quietHours ? QUIET_END_HOUR : 0, minute: 0 },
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

const SIGNATURE_KEY = "pauz-monitor-signature";

const snoozeKey = (appId: string) => `pauz-snooze-${appId}`;

/** 2.4.2 "오늘은 받지 않기": 이 앱의 미션 알림을 내일 0시까지 보내지 않는다 */
export function snoozeToday(appId: string, limit: AppLimit, hourlyWage: number) {
  if (screenTimeMode === "android") PauzScreenTime?.snoozeToday(appId);
  if (!ios) return;
  const tomorrow = new Date();
  tomorrow.setHours(24, 0, 0, 0);
  ios.userDefaultsSet(snoozeKey(appId), tomorrow.getTime());
  for (const minutes of notifyThresholds(limit.intervalMinutes)) {
    configureMissionNotification(ios, appId, minutes, hourlyWage, tomorrow);
  }
}
