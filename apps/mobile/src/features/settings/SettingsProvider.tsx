import AsyncStorage from "@react-native-async-storage/async-storage";
import { MINIMUM_WAGE } from "@team2/shared";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { clearRestrictionLinks, syncRestrictions } from "@/features/app-limit/api/restrictions";
import { hasSession } from "@/features/auth/session";
import {
  fetchActivityCounts,
  fetchMissionSettings,
  recordMissionResult,
  saveMissionEnabled,
} from "@/features/mission/api/missions";
import { allApps, type MissionType, profile } from "@/features/mock/data";
import { fetchProfile, saveProfile } from "@/features/my/api/profile";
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
  /** 직접 올린 프로필 사진. 없으면 시안 아바타 아이콘을 쓴다 */
  avatarUrl?: string;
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
  /** 3.1.1 오늘 끝까지 한 미션 수와 멈추기 성공 횟수 */
  missionStats: { completed: number; stopped: number };
  /** 3.4.2 미션 결과 기록. 미리 해보기는 기록하지 않는다 (3.1.4) */
  recordMission: (type: MissionType, result: { completed: boolean; stopped: boolean }) => void;
  /**
   * 가입을 마친 사용자의 서버 설정(프로필·미션 켜기/끄기·오늘 기록)을 받아 오고, 이후 바뀌는 설정을 서버에 보낸다.
   * 앱 제한은 네이티브 감시가 기기 값으로 돌기 때문에 기기 값을 서버에 맞춰 넣는다.
   */
  connectServer: () => Promise<void>;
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
const initialMissionStats = { completed: 0, stopped: 0 };

// 서버 저장은 화면을 막지 않는다. 실패하면 다음에 값이 바뀌거나 다시 연결될 때 다시 보낸다
const warn = (what: string) => (error: unknown) => {
  if (__DEV__) console.warn(`[sync] ${what}`, error);
};

/** 로그아웃한 뒤에는 서버에 보내지 않는다. 보냈으면 true */
const whenSignedIn = async (send: () => Promise<unknown>) => {
  if (!(await hasSession())) return false;
  await send();
  return true;
};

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

// 앱 설정. 가입을 마친 뒤(connectServer)에는 서버와 맞추고, 로그인 전·Expo Go에서는 앱 안에서만 유지한다.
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
  const [avatarUrl, setAvatarUrl] = useState<string>();
  const [connected, setConnected] = useState(false);
  // 서버에 마지막으로 저장된 값. 이 값과 달라진 것만 보낸다
  const serverProfile = useRef<{ nickname: string; hourlyRateKrw: number } | null>(null);
  const serverMissions = useRef<{
    known: ReadonlySet<string>;
    enabled: Partial<Record<MissionType, boolean>>;
  } | null>(null);

  const connectServer = useCallback(async () => {
    if (!(await hasSession())) return;
    const [remoteProfile, missionSettings, counts] = await Promise.all([
      fetchProfile(),
      fetchMissionSettings().catch(warn("mission-settings")),
      fetchActivityCounts().catch(warn("activity-counts")),
    ]);
    serverProfile.current = {
      nickname: remoteProfile.nickname,
      hourlyRateKrw: remoteProfile.hourlyRateKrw,
    };
    setNickname(remoteProfile.nickname);
    setHourlyWage(remoteProfile.hourlyRateKrw);
    setAvatarUrl(remoteProfile.avatarUrl);
    if (missionSettings) {
      const types = Object.keys(initialMissions) as MissionType[];
      const enabled = Object.fromEntries(
        types
          .filter((type) => missionSettings.known.has(type))
          .map((type) => [type, !missionSettings.disabled.has(type)]),
      ) as Partial<Record<MissionType, boolean>>;
      serverMissions.current = { known: missionSettings.known, enabled };
      // 서버가 모르는 미션은 기기 값을 그대로 둔다
      setEnabledMissions((prev) => ({ ...prev, ...enabled }));
    }
    if (counts) setMissionStats({ completed: counts.missionCompleted, stopped: counts.appStopped });
    setConnected(true);
  }, []);

  useEffect(() => {
    if (!connected) return;
    // 편집 화면에서 여러 앱을 한꺼번에 지울 때 요청을 한 번에 모은다
    const timer = setTimeout(() => {
      whenSignedIn(() => syncRestrictions(limits)).catch(warn("app-restrictions"));
    }, 400);
    return () => clearTimeout(timer);
  }, [connected, limits]);

  useEffect(() => {
    const server = serverProfile.current;
    if (!connected || !server) return;
    const patch = {
      ...(nickname !== server.nickname ? { nickname } : {}),
      ...(hourlyWage !== server.hourlyRateKrw ? { hourlyRateKrw: hourlyWage } : {}),
    };
    if (Object.keys(patch).length === 0) return;
    let saved: Awaited<ReturnType<typeof saveProfile>> | undefined;
    whenSignedIn(async () => {
      saved = await saveProfile(patch);
    })
      .then(() => {
        if (saved)
          serverProfile.current = { nickname: saved.nickname, hourlyRateKrw: saved.hourlyRateKrw };
      })
      .catch(warn("profile"));
  }, [connected, nickname, hourlyWage]);

  useEffect(() => {
    const server = serverMissions.current;
    if (!connected || !server) return;
    for (const type of Object.keys(enabledMissions) as MissionType[]) {
      const enabled = enabledMissions[type];
      if (!server.known.has(type) || server.enabled[type] === enabled) continue;
      whenSignedIn(() => saveMissionEnabled(type, enabled))
        .then((sent) => {
          if (sent) server.enabled[type] = enabled;
        })
        .catch(warn("mission-settings"));
    }
  }, [connected, enabledMissions]);

  // 네이티브 감시가 이 배열이 바뀔 때만 다시 걸리도록 따로 기억한다
  const registeredApps = useMemo(
    () => Object.keys(limits).flatMap((id) => (apps[id] ? [apps[id]] : [])),
    [apps, limits],
  );

  const value = useMemo<Settings>(
    () => ({
      nickname,
      setNickname,
      avatarUrl,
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
      recordMission: (type, { completed, stopped }) => {
        setMissionStats((prev) => ({
          completed: prev.completed + (completed ? 1 : 0),
          stopped: prev.stopped + (stopped ? 1 : 0),
        }));
        if (!connected) return;
        const missionKnown = serverMissions.current?.known.has(type) ?? false;
        whenSignedIn(() => recordMissionResult({ type, completed, stopped, missionKnown })).catch(
          warn("activity"),
        );
      },
      connectServer,
      reset: async () => {
        setConnected(false);
        serverProfile.current = null;
        serverMissions.current = null;
        setAvatarUrl(undefined);
        setNickname(profile.nickname);
        setHourlyWage(MINIMUM_WAGE);
        setApps(initialApps);
        setLimits(initialLimits);
        setEnabledMissions(initialMissions);
        setLiveActivity(true);
        setMissionStats(initialMissionStats);
        await Promise.all([AsyncStorage.removeItem(STORAGE_KEY), clearRestrictionLinks()]);
      },
    }),
    [
      nickname,
      avatarUrl,
      hourlyWage,
      apps,
      registeredApps,
      limits,
      hydrated,
      enabledMissions,
      liveActivity,
      missionStats,
      connected,
      connectServer,
    ],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Settings {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error("SettingsProvider 안에서만 쓸 수 있어요");
  return settings;
}
