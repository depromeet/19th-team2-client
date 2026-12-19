import type { MockApp } from "@/features/mock/data";
import type { AppLimit } from "@/features/settings/SettingsProvider";

/** 시안: 정렬은 알림 켜짐 → 사용 시간 순으로 자동으로 맞춰진다 */
export function sortApps(apps: MockApp[], limits: Record<string, AppLimit>): MockApp[] {
  return [...apps].sort((a, b) => {
    const on = Number(limits[b.id]?.enabled ?? false) - Number(limits[a.id]?.enabled ?? false);
    return on !== 0 ? on : b.todayMinutes - a.todayMinutes;
  });
}
