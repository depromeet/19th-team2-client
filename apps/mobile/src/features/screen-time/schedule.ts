import type { AppLimit } from "@/features/settings/SettingsProvider";

const DAY_MINUTES = 24 * 60;

/** 며칠 전(기본 오늘) 자정 */
export function startOfDay(now = new Date(), daysAgo = 0): Date {
  const start = new Date(now);
  start.setDate(start.getDate() - daysAgo);
  start.setHours(0, 0, 0, 0);
  return start;
}

/** 기기 시간대 기준 날짜. 하루짜리 기록이 오늘 것인지 가릴 때 쓴다 */
export const dayKey = (now = new Date()) => startOfDay(now).toDateString();

/** 오늘 이 앱을 재기 시작하는 시각. 오늘 등록한 앱은 등록한 때부터 잰다 */
export const measureStart = (limit: AppLimit, now = new Date()) =>
  new Date(Math.max(startOfDay(now).getTime(), limit.registeredAt));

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
