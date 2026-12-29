import type { Href } from "expo-router";
import type { SignInResult } from "@/features/auth/session";
import { isOnboarded, lastStep } from "@/features/onboarding/onboardingState";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 로그인 결과를 기기 설정에 반영하고 다음에 갈 화면을 돌려준다 */
export function useSignInDestination(): (result: SignInResult) => Promise<Href> {
  const { setHourlyWage, connectServer } = useSettings();
  return async ({ hasProfile, hourlyRateKrw }) => {
    // 가입자라도 이 기기에서 온보딩(앱 선택·권한)을 끝내지 않았으면 온보딩부터 지난다. 시급은 서버 값으로 채운다
    if (hasProfile && (await isOnboarded())) {
      connectServer().catch(() => {});
      return "/dashboard";
    }
    if (hourlyRateKrw !== undefined) setHourlyWage(hourlyRateKrw);
    return lastStep();
  };
}
