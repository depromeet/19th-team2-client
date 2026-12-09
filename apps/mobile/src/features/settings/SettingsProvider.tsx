import { MINIMUM_WAGE } from "@team2/shared";
import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { MissionType } from "@/features/mock/data";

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
  hourlyWage: number;
  setHourlyWage: (wage: number) => void;
  limits: Record<string, AppLimit>;
  setLimit: (appId: string, limit: AppLimit) => void;
  removeLimit: (appId: string) => void;
  enabledMissions: Record<MissionType, boolean>;
  toggleMission: (type: MissionType) => void;
  liveActivity: boolean;
  setLiveActivity: (on: boolean) => void;
  /** 3.1.1 오늘 받은 미션 수와 멈추기 성공 횟수 */
  missionStats: { received: number; stopped: number };
  /** 3.4.2 미션 결과 기록. 미리 해보기는 기록하지 않는다 (3.1.4) */
  recordMission: (stopped: boolean) => void;
};

const SettingsContext = createContext<Settings | null>(null);

// 서버·스크린타임 연동 전까지 앱 안에서만 유지하는 설정. 연동되면 이 Provider의 저장 방식만 바꾼다.
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [hourlyWage, setHourlyWage] = useState(MINIMUM_WAGE);
  const [limits, setLimits] = useState<Record<string, AppLimit>>({
    instagram: defaultAppLimit,
    youtube: defaultAppLimit,
    webtoon: defaultAppLimit,
    x: { ...defaultAppLimit, enabled: false },
  });
  const [enabledMissions, setEnabledMissions] = useState<Record<MissionType, boolean>>({
    quiz: true,
    breath: true,
    standup: true,
    flip: true,
  });
  const [liveActivity, setLiveActivity] = useState(true);
  const [missionStats, setMissionStats] = useState({ received: 3, stopped: 2 });

  const value = useMemo<Settings>(
    () => ({
      hourlyWage,
      setHourlyWage,
      limits,
      setLimit: (appId, limit) => setLimits((prev) => ({ ...prev, [appId]: limit })),
      removeLimit: (appId) =>
        setLimits((prev) => {
          const { [appId]: _removed, ...rest } = prev;
          return rest;
        }),
      enabledMissions,
      toggleMission: (type) => setEnabledMissions((prev) => ({ ...prev, [type]: !prev[type] })),
      liveActivity,
      setLiveActivity,
      missionStats,
      recordMission: (stopped) =>
        setMissionStats((prev) => ({
          received: prev.received + 1,
          stopped: prev.stopped + (stopped ? 1 : 0),
        })),
    }),
    [hourlyWage, limits, enabledMissions, liveActivity, missionStats],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Settings {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error("SettingsProvider 안에서만 쓸 수 있어요");
  return settings;
}
