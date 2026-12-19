import type { AppLimit } from "@/features/settings/SettingsProvider";

/** 쉬는 시간(밤 12시~아침 8시)이 켜져 있으면 아침 8시부터 잰다 (C.1 쉬는 시간 구간 집계 제외) */
export const QUIET_END_HOUR = 8;
const DAY_MINUTES = 24 * 60;

/** 오늘 이 앱을 재기 시작하는 시각. 고른 요일이 아니거나 아직 쉬는 시간이면 null */
export function measureStart(limit: AppLimit, now = new Date()): Date | null {
  if (!limit.days.includes(now.getDay())) return null;
  const start = new Date(now);
  start.setHours(limit.quietHours ? QUIET_END_HOUR : 0, 0, 0, 0);
  return now < start ? null : start;
}

/**
 * iOS는 사용 시간을 직접 읽을 수 없어, "N분 사용" 이벤트가 언제 울렸는지로 오늘 사용 시간을 잰다.
 * 처음 1시간은 1분, 4시간까지는 5분, 그 뒤로는 15분 간격이고 알림 주기의 배수는 꼭 넣는다.
 */
export function usageThresholds(intervalMinutes: number): number[] {
  const marks = new Set<number>();
  for (let m = 1; m <= 60; m += 1) marks.add(m);
  for (let m = 65; m <= 240; m += 5) marks.add(m);
  for (let m = 255; m < DAY_MINUTES; m += 15) marks.add(m);
  for (const m of notifyThresholds(intervalMinutes)) marks.add(m);
  return [...marks].sort((a, b) => a - b);
}

// 알림 주기가 아주 짧아도 이벤트가 너무 많아지지 않게 하루 알림 수를 묶어 둔다
const MAX_NOTIFICATIONS_PER_DAY = 48;

/** 알림 주기마다 알림을 보낼 사용 시간 (분) */
export function notifyThresholds(intervalMinutes: number): number[] {
  if (intervalMinutes <= 0) return [];
  const marks: number[] = [];
  for (
    let m = intervalMinutes;
    m < DAY_MINUTES && marks.length < MAX_NOTIFICATIONS_PER_DAY;
    m += intervalMinutes
  ) {
    marks.push(m);
  }
  return marks;
}

export const thresholdEventName = (minutes: number) => `m${minutes}`;

export function minutesFromEventName(name: string | undefined): number {
  const match = name?.match(/^m(\d+)$/);
  return match ? Number(match[1]) : 0;
}
