import type { TrackedApp } from "@/features/screen-time/types";
import type { AppLimit } from "@/features/settings/SettingsProvider";

/** 3.3.1.1 정렬: 알림 켜짐 → 오늘 사용 시간 순 */
export function sortApps(
  apps: TrackedApp[],
  limits: Record<string, AppLimit>,
  minutes: Record<string, number>,
): TrackedApp[] {
  return [...apps].sort((a, b) => {
    const on = Number(limits[b.id]?.enabled ?? false) - Number(limits[a.id]?.enabled ?? false);
    return on !== 0 ? on : (minutes[b.id] ?? 0) - (minutes[a.id] ?? 0);
  });
}
