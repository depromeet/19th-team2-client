import { costOf } from "@team2/shared";

/** 시급을 바꾸거나 앱을 등록 해제한 때까지의 오늘 기록 */
export type UsageRecord = { minutes: number; cost: number };

/**
 * 오늘 쓴 시간을 금액으로 바꾼다. 시급을 바꾸기 전에 쓴 시간은 그때 시급으로 셈한 금액을 그대로 두고,
 * 그 뒤에 쓴 시간에만 지금 시급을 적용한다 (3.2.4).
 */
export function dayCost(minutes: number, hourlyWage: number, before?: UsageRecord): number {
  if (!before) return costOf(minutes, hourlyWage);
  return before.cost + costOf(Math.max(0, minutes - before.minutes), hourlyWage);
}
