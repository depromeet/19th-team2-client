import { useEffect, useState } from "react";
import { loadProviderLabel } from "@/features/auth/loginProvider";
import { startOfDay } from "@/features/screen-time/schedule";
import { useSettings } from "@/features/settings/SettingsProvider";

const DAY_MS = 24 * 60 * 60 * 1000;

/** 가입한 날을 1일째로 센다. 가입일을 모르면 undefined */
export function daysTogether(joinedAt: string | undefined, now = new Date()): number | undefined {
  const joined = joinedAt ? new Date(joinedAt) : undefined;
  if (!joined || Number.isNaN(joined.getTime())) return undefined;
  const days = Math.round((startOfDay(now).getTime() - startOfDay(joined).getTime()) / DAY_MS);
  return Math.max(days, 0) + 1;
}

/** 마이페이지·계정 관리의 로그인 방법과 함께한 날. 아직 모르는 값은 비워서 화면에 그리지 않는다 */
export function useAccountSummary(): { provider?: string; together?: string } {
  const { joinedAt } = useSettings();
  const [provider, setProvider] = useState<string>();
  useEffect(() => {
    loadProviderLabel().then(setProvider);
  }, []);
  const days = daysTogether(joinedAt);
  return { provider, together: days === undefined ? undefined : `함께한 지 ${days}일째` };
}
