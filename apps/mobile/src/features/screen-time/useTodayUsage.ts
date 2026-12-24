import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppState } from "react-native";
import { sortApps } from "@/features/app-limit/sortApps";
import { type MockApp, mockYesterdayMinutes } from "@/features/mock/data";
import { dayKey } from "@/features/screen-time/schedule";
import {
  getTodayUsage,
  getYesterdayUsage,
  screenTimeMode,
} from "@/features/screen-time/screenTime";
import type { TrackedApp } from "@/features/screen-time/types";
import { dayCost, type UsageRecord } from "@/features/settings/dayCost";
import { useSettings } from "@/features/settings/SettingsProvider";

type TodayUsage = {
  /** 등록된 앱의 오늘 기록. 등록 해제하거나 시급을 바꿀 때 남길 값이기도 하다 */
  byApp: Record<string, UsageRecord>;
  /** 오늘 등록 해제한 앱의 기록까지 더한 합계 */
  total: UsageRecord;
  /** 오늘 쓴 앱. 많이 쓴 순서이고 등록 해제한 앱도 들어 있다 (1.2.1) */
  used: { app: TrackedApp; usage: UsageRecord }[];
  /** 어제 같은 시각까지 쓴 시간 (분). 기록이 없으면 null */
  yesterdayMinutes: number | null;
  /** 사용 시간을 한 번이라도 읽었는지. 읽기 전을 사용량 0으로 보면 안 된다 */
  ready: boolean;
  /** 1.1.5 새로고침. 실패하면 false이고 이전 값을 유지한다 */
  refresh: () => boolean;
};

type Reading = { day: string; minutes: Record<string, number>; yesterday: number | null };

const NONE: UsageRecord = { minutes: 0, cost: 0 };
const add = (a: UsageRecord, b: UsageRecord): UsageRecord => ({
  minutes: a.minutes + b.minutes,
  cost: a.cost + b.cost,
});
const mockMinutes = (app: object) => (app as Partial<MockApp>).todayMinutes ?? 0;

/**
 * 오늘 사용 시간과 금액. 화면에 들어오거나 앱으로 돌아올 때 다시 읽는다 (1.1.5).
 * 목업에서는 예시 값을 쓰고, 새로고침하면 사용 시간이 조금 늘어난 것처럼 보여 준다.
 */
export function useTodayUsage(): TodayUsage {
  const { registeredApps, apps, limits, hourlyWage, dayRecords } = useSettings();
  const [reading, setReading] = useState<Reading | null>(null);
  const [mockExtra, setMockExtra] = useState(0);

  const read = useCallback(() => {
    try {
      setReading(
        screenTimeMode === "mock"
          ? {
              day: dayKey(),
              minutes: Object.fromEntries(registeredApps.map((app) => [app.id, mockMinutes(app)])),
              yesterday: mockYesterdayMinutes,
            }
          : {
              day: dayKey(),
              minutes: getTodayUsage(registeredApps, limits),
              yesterday: getYesterdayUsage(registeredApps, limits),
            },
      );
      return true;
    } catch {
      return false;
    }
  }, [registeredApps, limits]);

  useFocusEffect(
    useCallback(() => {
      read();
    }, [read]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") read();
    });
    return () => subscription.remove();
  }, [read]);

  // 화면을 켜 둔 채 자정을 넘기면 날짜와 오늘 집계를 새로 읽는다 (1.1.1)
  useEffect(() => {
    const timer = setInterval(() => {
      if (reading && reading.day !== dayKey()) read();
    }, 30_000);
    return () => clearInterval(timer);
  }, [reading, read]);

  const usage = useMemo(() => {
    const { beforeWageChange, removed } = dayRecords();
    const minutesOf = (id: string, index: number) =>
      (reading?.minutes[id] ?? 0) + (index === 0 ? mockExtra : 0);
    const byApp = Object.fromEntries(
      registeredApps.map((app, index) => {
        const minutes = minutesOf(app.id, index);
        return [app.id, { minutes, cost: dayCost(minutes, hourlyWage, beforeWageChange[app.id]) }];
      }),
    );
    const merged = { ...byApp };
    for (const [id, record] of Object.entries(removed))
      merged[id] = add(merged[id] ?? NONE, record);
    const used = sortApps(
      Object.keys(merged).flatMap((id) => (apps[id] ? [apps[id]] : [])),
      limits,
      Object.fromEntries(Object.entries(merged).map(([id, record]) => [id, record.minutes])),
    ).flatMap((app) => {
      const record = merged[app.id];
      return record && record.minutes > 0 ? [{ app, usage: record }] : [];
    });
    return { byApp, used, total: Object.values(merged).reduce(add, NONE) };
  }, [reading, mockExtra, registeredApps, apps, limits, hourlyWage, dayRecords]);

  return {
    ...usage,
    yesterdayMinutes: reading?.yesterday ?? null,
    ready: reading !== null,
    refresh: () => {
      if (screenTimeMode === "mock") setMockExtra((m) => m + 1 + Math.floor(Math.random() * 4));
      return read();
    },
  };
}
