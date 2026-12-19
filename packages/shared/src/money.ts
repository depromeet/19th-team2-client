/** 2026년 최저시급 (원). 시급을 직접 입력하지 않으면 이 값으로 계산한다. */
export const MINIMUM_WAGE = 10_320;

const withCommas = (n: number) =>
  String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** 12000 → "12,000원", signed면 "-12,000원" */
export function formatWon(amount: number, options: { signed?: boolean } = {}): string {
  const sign = options.signed && amount > 0 ? "-" : amount < 0 ? "-" : "";
  return `${sign}${withCommas(amount)}원`;
}

/** 12000 → "₩12,000" (최종 시안의 금액 표기) */
export function formatCurrency(amount: number): string {
  return `${amount < 0 ? "-" : ""}₩${withCommas(amount)}`;
}

/** 숫자만 콤마로 묶는다. 입력칸 표시용 */
export function formatNumber(n: number): string {
  return withCommas(n);
}

/** 75 → "1시간 15분", 48 → "48분", 27360 → "456시간" */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}분`;
  if (m === 0) return `${h}시간`;
  return `${h}시간 ${m}분`;
}

/** 쓴 시간을 시급으로 바꾼 금액 (원, 반올림) */
export function costOf(minutes: number, hourlyWage: number): number {
  return Math.round((minutes * hourlyWage) / 60);
}

/** 하루 평균 사용 시간이 1년 동안 이어지면 화면 속에서 보내는 날 수 (24시간 = 1일, 반올림) */
export function daysPerYear(minutesPerDay: number): number {
  return Math.round((minutesPerDay * 365) / (60 * 24));
}
