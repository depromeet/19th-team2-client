import AsyncStorage from "@react-native-async-storage/async-storage";
import { MINIMUM_WAGE } from "@team2/shared";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { allApps, type MissionType, profile } from "@/features/mock/data";
import { screenTimeMode } from "@/features/screen-time/screenTime";
import type { TrackedApp } from "@/features/screen-time/types";

export type AppLimit = {
  /** 제한 켜짐 */
  enabled: boolean;
  /** 미션 알림 주기 (분) */
  intervalMinutes: number;
  /** 밤 12시~아침 8시 미션 쉬기 */
  quietHours: boolean;
  /** 0=일 ... 6=토 */
  days: number[];
};

export const defaultAppLimit: AppLimit = {
  enabled: true,
  intervalMinutes: 60,
  quietHours: true,
  days: [0, 1, 2, 3, 4, 5, 6],
};

type Settings = {
  /** 4.1 닉네임 (마이 > 계정 관리 > 닉네임 수정) */
  nickname: string;
  setNickname: (nickname: string) => void;
  hourlyWage: number;
  setHourlyWage: (wage: number) => void;
  /** 관리할 수 있는 앱 (이름·아이콘). 등록 여부는 limits에 있는지로 정한다 */
  apps: Record<string, TrackedApp>;
  /** 관리 앱 선택에서 고른 앱을 기억한다 (Android 설치 앱·iOS 시스템 선택) */
  rememberApps: (apps: TrackedApp[]) => void;
  /** 등록된 앱. limits에 있는 앱만, 등록 순서대로 */
  registeredApps: TrackedApp[];
  /** 기기에 저장해 둔 설정을 다 읽었는지. 읽기 전에 네이티브 감시를 바꾸면 안 된다 */
  loaded: boolean;
  /** 지금 설정을 기기에 저장한다. 실패하면 예외를 던진다 (온보딩 완료) */
  save: () => Promise<void>;
  limits: Record<string, AppLimit>;
  setLimit: (appId: string, limit: AppLimit) => void;
  removeLimit: (appId: string) => void;
  enabledMissions: Record<MissionType, boolean>;
  /** 2.1 미션 카드에서 랜덤 미션에 추가·제외 */
  setMissionEnabled: (type: MissionType, on: boolean) => void;
  /** 2.1 "모든 미션 추가하기" */
  enableAllMissions: () => void;
  liveActivity: boolean;
  setLiveActivity: (on: boolean) => void;
  /** 3.1.1 오늘 받은 미션 수와 멈추기 성공 횟수 */
  missionStats: { received: number; stopped: number };
  /** 3.4.2 미션 결과 기록. 미리 해보기는 기록하지 않는다 (3.1.4) */
  recordMission: (stopped: boolean) => void;
  /** 회원 탈퇴 때 기기 설정을 모두 지우고 처음 상태로 돌린다. 등록 앱이 비면 스크린타임 감시도 멈춘다 */
  reset: () => Promise<void>;
};

const SettingsContext = createContext<Settings | null>(null);

const native = screenTimeMode !== "mock";
const STORAGE_KEY = "pauz.screen-time.v1";
type Stored = {
  apps: Record<string, TrackedApp>;
  limits: Record<string, AppLimit>;
  hourlyWage: number;
};
const store = (stored: Stored) => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

const initialMissions: Record<MissionType, boolean> = {
  singing: true,
  cat: true,
  pop: true,
  tree: true,
};
const initialMissionStats = { received: 3, stopped: 2 };

// 목업(Expo Go)은 예시 앱이 등록된 상태로 시작한다. 실제 스크린타임은 온보딩에서 고른 앱만 쓴다.
const initialApps: Record<string, TrackedApp> = native
  ? {}
  : Object.fromEntries(allApps.map((app) => [app.id, app]));
const initialLimits: Record<string, AppLimit> = native
  ? {}
  : {
      instagram: defaultAppLimit,
      youtube: defaultAppLimit,
      webtoon: defaultAppLimit,
      x: { ...defaultAppLimit, enabled: false },
    };

// 서버 연동 전까지 앱 안에서만 유지하는 설정. 연동되면 이 Provider의 저장 방식만 바꾼다.
// 실제 스크린타임을 쓸 때는 앱이 꺼져도 네이티브 감시가 계속되므로, 등록 앱·알림 설정·시급은 기기에 저장한다.
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [nickname, setNickname] = useState(profile.nickname);
  const [hourlyWage, setHourlyWage] = useState(MINIMUM_WAGE);
  const [apps, setApps] = useState(initialApps);
  const [limits, setLimits] = useState(initialLimits);
  const [hydrated, setHydrated] = useState(!native);

  useEffect(() => {
    if (!native) return;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const stored = JSON.parse(raw) as Stored;
        setApps(stored.apps);
        setLimits(stored.limits);
        setHourlyWage(stored.hourlyWage);
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!native || !hydrated) return;
    store({ apps, limits, hourlyWage }).catch(() => {});
  }, [apps, limits, hourlyWage, hydrated]);
  const [enabledMissions, setEnabledMissions] = useState(initialMissions);
  const [liveActivity, setLiveActivity] = useState(true);
  const [missionStats, setMissionStats] = useState(initialMissionStats);

  // 네이티브 감시가 이 배열이 바뀔 때만 다시 걸리도록 따로 기억한다
  const registeredApps = useMemo(
    () => Object.keys(limits).flatMap((id) => (apps[id] ? [apps[id]] : [])),
    [apps, limits],
  );

  const value = useMemo<Settings>(
    () => ({
      nickname,
      setNickname,
      hourlyWage,
      setHourlyWage,
      apps,
      rememberApps: (picked) =>
        setApps((prev) => ({ ...prev, ...Object.fromEntries(picked.map((app) => [app.id, app])) })),
      registeredApps,
      loaded: hydrated,
      save: () => (native ? store({ apps, limits, hourlyWage }) : Promise.resolve()),
      limits,
      setLimit: (appId, limit) => setLimits((prev) => ({ ...prev, [appId]: limit })),
      removeLimit: (appId) =>
        setLimits((prev) => {
          const { [appId]: _removed, ...rest } = prev;
          return rest;
        }),
      enabledMissions,
      setMissionEnabled: (type, on) => setEnabledMissions((prev) => ({ ...prev, [type]: on })),
      enableAllMissions: () =>
        setEnabledMissions(
          (prev) =>
            Object.fromEntries(Object.keys(prev).map((type) => [type, true])) as Record<
              MissionType,
              boolean
            >,
        ),
      liveActivity,
      setLiveActivity,
      missionStats,
      recordMission: (stopped) =>
        setMissionStats((prev) => ({
          received: prev.received + 1,
          stopped: prev.stopped + (stopped ? 1 : 0),
        })),
      reset: async () => {
        setNickname(profile.nickname);
        setHourlyWage(MINIMUM_WAGE);
        setApps(initialApps);
        setLimits(initialLimits);
        setEnabledMissions(initialMissions);
        setLiveActivity(true);
        setMissionStats(initialMissionStats);
        await AsyncStorage.removeItem(STORAGE_KEY);
      },
    }),
    [
      nickname,
      hourlyWage,
      apps,
      registeredApps,
      limits,
      hydrated,
      enabledMissions,
      liveActivity,
      missionStats,
    ],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Settings {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error("SettingsProvider 안에서만 쓸 수 있어요");
  return settings;
}
