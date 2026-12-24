import AsyncStorage from "@react-native-async-storage/async-storage";

// 이 기기에서 온보딩(앱 선택·권한·시급)을 끝냈는지.
// 서버 프로필이 있어도 iOS는 앱을 지웠다 깔면 키체인 토큰만 남고 기기 설정은 비므로, 대시보드로 보내기 전에 이 표시를 본다.
const KEY = "pauz.onboarding.done.v1";
const STEP_KEY = "pauz.onboarding.step.v1";

const STEPS = ["/permissions", "/select-apps", "/hourly-wage", "/done"] as const;
export type OnboardingStep = (typeof STEPS)[number];

export async function isOnboarded(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEY).catch(() => null)) === "1";
}

export function markOnboarded(): Promise<void> {
  return AsyncStorage.setItem(KEY, "1");
}

export function clearOnboarded(): Promise<void> {
  return AsyncStorage.multiRemove([KEY, STEP_KEY]);
}

/** 앱을 껐다 켜도 이어서 할 수 있게 지금 온보딩 단계를 남긴다 (0.1.1). 못 남기면 처음 단계부터 한다 */
export function rememberStep(step: OnboardingStep): Promise<void> {
  return AsyncStorage.setItem(STEP_KEY, step).catch(() => {});
}

export async function lastStep(): Promise<OnboardingStep> {
  const saved = await AsyncStorage.getItem(STEP_KEY).catch(() => null);
  return STEPS.find((step) => step === saved) ?? "/permissions";
}
