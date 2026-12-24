import type { TrackedApp } from "@/features/screen-time/types";
import type { AppLimit } from "@/features/settings/SettingsProvider";

/** 오늘 사용 시간이 긴 순. 같으면 최근에 등록한 앱이 먼저 (1.2.1, 3.3.3.1) */
export function sortApps(
  apps: TrackedApp[],
  limits: Record<string, AppLimit>,
  minutes: Record<string, number>,
): TrackedApp[] {
  return [...apps].sort(
    (a, b) =>
      (minutes[b.id] ?? 0) - (minutes[a.id] ?? 0) ||
      (limits[b.id]?.registeredAt ?? 0) - (limits[a.id]?.registeredAt ?? 0),
  );
}
