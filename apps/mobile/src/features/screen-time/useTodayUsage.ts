import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { type MockApp, mockTodayMinutes } from "@/features/mock/data";
import { getTodayUsage, screenTimeMode } from "@/features/screen-time/screenTime";
import { useSettings } from "@/features/settings/SettingsProvider";

type TodayUsage = {
  /** 앱별 오늘 유효 사용 시간 (분) */
  byApp: Record<string, number>;
  /** 등록된 앱 전체 (분) */
  total: number;
  /** 1.1.6 새로고침. 실패하면 false */
  refresh: () => boolean;
};

const mockMinutes = (app: object) => (app as Partial<MockApp>).todayMinutes ?? 0;

/**
 * 오늘 사용 시간. 화면에 들어오거나 앱으로 돌아올 때 다시 읽는다 (1.1.6).
 * 목업에서는 예시 값을 쓰고, 새로고침하면 사용 시간이 조금 늘어난 것처럼 보여 준다.
 */
export function useTodayUsage(): TodayUsage {
  const { registeredApps, apps, limits } = useSettings();
  const [byApp, setByApp] = useState<Record<string, number>>({});
  const [mockTotal, setMockTotal] = useState(mockTodayMinutes);

  const read = useCallback(() => {
    if (screenTimeMode === "mock") return true;
    try {
      // 1.3.1 삭제한 앱도 오늘 기록은 남긴다. 그래서 등록 앱이 아니라 기억하는 앱 전체를 읽는다
      setByApp(getTodayUsage(Object.values(apps), limits));
      return true;
    } catch {
      return false;
    }
  }, [apps, limits]);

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

  if (screenTimeMode === "mock") {
    return {
      byApp: Object.fromEntries(registeredApps.map((app) => [app.id, mockMinutes(app)])),
      total: mockTotal,
      refresh: () => {
        setMockTotal((m) => m + 1 + Math.floor(Math.random() * 4));
        return true;
      },
    };
  }

  return {
    byApp,
    total: Object.values(byApp).reduce((sum, m) => sum + m, 0),
    refresh: read,
  };
}
