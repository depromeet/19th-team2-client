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
  fetchKnownMissions,
  recordMissionResult,
} from "@/features/mission/api/missions";
import { allApps, type MissionType, profile } from "@/features/mock/data";
import { fetchProfile, saveProfile } from "@/features/my/api/profile";
import { dayKey } from "@/features/screen-time/schedule";
import { screenTimeMode } from "@/features/screen-time/screenTime";
import type { TrackedApp } from "@/features/screen-time/types";
import type { UsageRecord } from "@/features/settings/dayCost";

export type AppLimit = {
  /** 미션 알림 주기 (분) */
  intervalMinutes: number;
  /** 등록한 시각 (ms). 목록 순서와 어제 비교에 쓴다. 사용 시간은 등록 전이라도 자정부터 잰다 */
  registeredAt: number;
};

const DEFAULT_INTERVAL_MINUTES = 60;

/** 오늘 하루만 쓰는 기록. 날짜가 바뀌면 무시한다 */
type DayRecords = {
  day: string;
  /** 시급을 마지막으로 바꾼 때까지의 앱별 기록 */
  beforeWageChange: Record<string, UsageRecord>;
  /** 오늘 등록 해제한 앱이 해제 전까지 쓴 기록 (1.1.2) */
  removed: Record<string, UsageRecord>;
};

type Settings = {
  /** 4.1 닉네임 (마이 > 계정 관리 > 닉네임 수정) */
  nickname: string;
  /** 직접 올린 프로필 사진. 없으면 시안 아바타 아이콘을 쓴다 */
  avatarUrl?: string;
  /** 가입한 시각 (ISO, UTC). 서버에서 프로필을 받기 전에는 비어 있다 */
  joinedAt?: string;
  setNickname: (nickname: string) => void;
  hourlyWage: number;
  /** 온보딩·서버 값으로 시급을 채운다 */
  setHourlyWage: (wage: number) => void;
  /** 3.2.4 쓰던 중에 시급을 바꾼다. 지금까지 쓴 시간의 금액은 그대로 둔다 */
  changeHourlyWage: (wage: number, today: Record<string, UsageRecord>) => void;
  /** 관리할 수 있는 앱 (이름·아이콘). 등록 여부는 limits에 있는지로 정한다 */
  apps: Record<string, TrackedApp>;
  /** 관리 앱 선택에서 고른 앱을 기본 주기로 등록한다 */
  registerApps: (apps: TrackedApp[]) => void;
  /** 등록된 앱. limits에 있는 앱만, 등록 순서대로 */
  registeredApps: TrackedApp[];
  /** 기기에 저장해 둔 설정을 다 읽었는지. 읽기 전에 네이티브 감시를 바꾸면 안 된다 */
  loaded: boolean;
  /** 지금 설정(과 방금 고른 시급)을 기기에 저장한다. 실패하면 예외를 던진다 (0.6.1) */
  save: (patch?: { hourlyWage: number }) => Promise<void>;
  limits: Record<string, AppLimit>;
  setAlertInterval: (appId: string, minutes: number) => void;
  /** 등록을 해제한다. 오늘 쓴 기록은 홈 합계에 남긴다 */
  removeLimit: (appId: string, today?: UsageRecord) => void;
  /** 오늘 기록. 하루가 지났으면 비어 있다 */
  dayRecords: () => Omit<DayRecords, "day">;
  /** 직전에 한 미션. 다음 랜덤 선정에서 뺀다 (2.1.3) */
  lastMission?: MissionType;
  setLastMission: (type: MissionType) => void;
  liveActivity: boolean;
  setLiveActivity: (on: boolean) => void;
  /** 3.1.1 오늘 끝까지 한 미션 수와 멈추기 성공 횟수 */
  missionStats: { completed: number; stopped: number };
  /** 3.4.2 미션 결과 기록. 미리 해보기는 기록하지 않는다 (3.1.4) */
  recordMission: (type: MissionType, result: { completed: boolean; stopped: boolean }) => void;
  /**
   * 가입을 마친 사용자의 서버 설정(프로필·오늘 기록)을 받아 오고, 이후 바뀌는 설정을 서버에 보낸다.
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
  records?: DayRecords;
  lastMission?: MissionType;
  liveActivity?: boolean;
};
const store = (stored: Stored) => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

/** 이전 버전 저장본에는 켜기/끄기·요일·쉬는 시간이 들어 있고 등록 시각이 없다. 주기만 옮긴다 */
const toLimits = (stored: Record<string, Partial<AppLimit>>): Record<string, AppLimit> =>
  Object.fromEntries(
    Object.entries(stored).map(([id, limit]) => [
      id,
      {
        intervalMinutes: limit.intervalMinutes || DEFAULT_INTERVAL_MINUTES,
        registeredAt: limit.registeredAt ?? 0,
      },
    ]),
  );

/** 목업 앱의 아이콘은 번들마다 번호가 달라져서, 저장본 대신 지금 번들의 값을 쓴다 */
const toApps = (stored: Record<string, TrackedApp>): Record<string, TrackedApp> =>
  native ? stored : Object.fromEntries(allApps.map((app) => [app.id, app]));

const noRecords = (): DayRecords => ({ day: dayKey(), beforeWageChange: {}, removed: {} });
const todayRecords = (records: DayRecords) => (records.day === dayKey() ? records : noRecords());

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

// 앱 설정. 가입을 마친 뒤(connectServer)에는 서버와 맞춘다.
// 앱이 꺼져도 네이티브 감시가 계속되고 온보딩도 이어서 할 수 있어야 해서, 등록 앱·알림 주기·시급은 기기에 저장한다.
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [nickname, setNickname] = useState(profile.nickname);
  const [hourlyWage, setHourlyWage] = useState(MINIMUM_WAGE);
  const [apps, setApps] = useState<Record<string, TrackedApp>>({});
  const [limits, setLimits] = useState<Record<string, AppLimit>>({});
  const [records, setRecords] = useState(noRecords);
  const [lastMission, setLastMission] = useState<MissionType>();
  const [liveActivity, setLiveActivity] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const stored = JSON.parse(raw) as Stored;
        setApps(toApps(stored.apps));
        setLimits(toLimits(stored.limits));
        setHourlyWage(stored.hourlyWage);
        if (stored.records) setRecords(stored.records);
        setLastMission(stored.lastMission);
        setLiveActivity(stored.liveActivity ?? true);
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  const snapshot = useMemo<Stored>(
    () => ({ apps, limits, hourlyWage, records, lastMission, liveActivity }),
    [apps, limits, hourlyWage, records, lastMission, liveActivity],
  );
  useEffect(() => {
    if (hydrated) store(snapshot).catch(() => {});
  }, [snapshot, hydrated]);

  const [missionStats, setMissionStats] = useState(initialMissionStats);
  const [avatarUrl, setAvatarUrl] = useState<string>();
  const [joinedAt, setJoinedAt] = useState<string>();
  const [connected, setConnected] = useState(false);
  // 서버에 마지막으로 저장된 값. 이 값과 달라진 것만 보낸다
  const serverProfile = useRef<{ nickname: string; hourlyRateKrw: number } | null>(null);
  const knownMissions = useRef<ReadonlySet<string>>(new Set());

  const connectServer = useCallback(async () => {
    if (!(await hasSession())) return;
    const [remoteProfile, known, counts] = await Promise.all([
      fetchProfile(),
      fetchKnownMissions().catch(warn("missions")),
      fetchActivityCounts().catch(warn("activity-counts")),
    ]);
    serverProfile.current = {
      nickname: remoteProfile.nickname,
      hourlyRateKrw: remoteProfile.hourlyRateKrw,
    };
    setNickname(remoteProfile.nickname);
    setHourlyWage(remoteProfile.hourlyRateKrw);
    setAvatarUrl(remoteProfile.avatarUrl);
    setJoinedAt(remoteProfile.joinedAt);
    if (known) knownMissions.current = known;
    if (counts) setMissionStats({ completed: counts.missionCompleted, stopped: counts.appStopped });
    setConnected(true);
  }, []);

  useEffect(() => {
    if (!connected) return;
    // 여러 앱을 잇달아 지울 때 요청을 한 번에 모은다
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
      joinedAt,
      hourlyWage,
      setHourlyWage,
      changeHourlyWage: (wage, today) => {
        setRecords((prev) => ({ ...todayRecords(prev), beforeWageChange: today }));
        setHourlyWage(wage);
      },
      apps,
      registerApps: (picked) => {
        const added = Object.fromEntries(picked.map((app) => [app.id, app]));
        const registeredAt = Date.now();
        // 등록하면 오늘 자정부터 쓴 시간을 모두 잰다. 해제할 때 남겨 둔 기록과 두 번 더해지지 않게 지운다.
        // iOS는 다시 고른 앱에 새 키를 줘서 선택 값으로 같은 앱을 찾는다
        const selections = new Set(picked.flatMap((app) => app.selection ?? []));
        setRecords((prev) => ({
          ...prev,
          removed: Object.fromEntries(
            Object.entries(prev.removed).filter(
              ([id]) => !added[id] && !selections.has(apps[id]?.selection ?? ""),
            ),
          ),
        }));
        setApps((prev) => ({ ...prev, ...added }));
        setLimits((prev) => ({
          ...prev,
          ...Object.fromEntries(
            picked
              .filter((app) => !prev[app.id])
              .map((app) => [app.id, { intervalMinutes: DEFAULT_INTERVAL_MINUTES, registeredAt }]),
          ),
        }));
      },
      registeredApps,
      loaded: hydrated,
      save: (patch) => store({ ...snapshot, ...patch }),
      limits,
      setAlertInterval: (appId, intervalMinutes) =>
        setLimits((prev) => {
          const limit = prev[appId];
          return limit ? { ...prev, [appId]: { ...limit, intervalMinutes } } : prev;
        }),
      removeLimit: (appId, today) => {
        setLimits((prev) => {
          const { [appId]: _removed, ...rest } = prev;
          return rest;
        });
        setRecords((prev) => {
          const current = todayRecords(prev);
          const { [appId]: _before, ...beforeWageChange } = current.beforeWageChange;
          if (!today || today.minutes === 0) return { ...current, beforeWageChange };
          // 같은 날 다시 등록했다가 또 해제하면 앞선 기록에 더한다
          const earlier = current.removed[appId] ?? { minutes: 0, cost: 0 };
          return {
            ...current,
            beforeWageChange,
            removed: {
              ...current.removed,
              [appId]: {
                minutes: earlier.minutes + today.minutes,
                cost: earlier.cost + today.cost,
              },
            },
          };
        });
      },
      dayRecords: () => todayRecords(records),
      lastMission,
      setLastMission,
      liveActivity,
      setLiveActivity,
      missionStats,
      recordMission: (type, { completed, stopped }) => {
        setMissionStats((prev) => ({
          completed: prev.completed + (completed ? 1 : 0),
          stopped: prev.stopped + (stopped ? 1 : 0),
        }));
        if (!connected) return;
        const missionKnown = knownMissions.current.has(type);
        whenSignedIn(() => recordMissionResult({ type, completed, stopped, missionKnown })).catch(
          warn("activity"),
        );
      },
      connectServer,
      reset: async () => {
        setConnected(false);
        serverProfile.current = null;
        knownMissions.current = new Set();
        setAvatarUrl(undefined);
        setJoinedAt(undefined);
        setNickname(profile.nickname);
        setHourlyWage(MINIMUM_WAGE);
        setApps({});
        setLimits({});
        setRecords(noRecords());
        setLastMission(undefined);
        setLiveActivity(true);
        setMissionStats(initialMissionStats);
        await Promise.all([AsyncStorage.removeItem(STORAGE_KEY), clearRestrictionLinks()]);
      },
    }),
    [
      nickname,
      avatarUrl,
      joinedAt,
      hourlyWage,
      apps,
      registeredApps,
      limits,
      hydrated,
      records,
      snapshot,
      lastMission,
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
