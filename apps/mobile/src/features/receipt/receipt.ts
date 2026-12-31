import { formatWon } from "@team2/shared";

const two = (n: number) => String(n).padStart(2, "0");

/** 영수증에 찍는 발행 시각. 바코드 아래 번호는 같은 시각을 붙여 쓴다 */
export function receiptStamp(at: Date) {
  const [year, month, day] = [at.getFullYear(), two(at.getMonth() + 1), two(at.getDate())];
  const [hour, minute] = [two(at.getHours()), two(at.getMinutes())];
  return {
    date: `${year}/${month}/${day}`,
    time: `${hour}:${minute}`,
    code: `${year}${month}${day} ${hour}${minute}`,
  };
}

/** 83 → "1h 23m". 1시간이 안 되면 "23m" */
export function receiptDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  return hours > 0 ? `${hours}h ${total % 60}m` : `${total}m`;
}

/** 어제 같은 시각과 견준 문구. 어제 기록이 없으면 null (1.1.4) */
export function comparisonText(diff: number | null): string | null {
  if (diff === null) return null;
  if (diff === 0) return "어제와 같은 금액을 썼어요";
  return `어제보다 ${formatWon(Math.abs(diff))} ${diff > 0 ? "더" : "덜"} 썼어요`;
}
