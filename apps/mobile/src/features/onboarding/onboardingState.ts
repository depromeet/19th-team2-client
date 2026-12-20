import AsyncStorage from "@react-native-async-storage/async-storage";

// 이 기기에서 온보딩(앱 선택·권한·시급)을 끝냈는지.
// 서버 프로필이 있어도 iOS는 앱을 지웠다 깔면 키체인 토큰만 남고 기기 설정은 비므로, 대시보드로 보내기 전에 이 표시를 본다.
const KEY = "pauz.onboarding.done.v1";

export async function isOnboarded(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEY).catch(() => null)) === "1";
}

export function markOnboarded(): Promise<void> {
  return AsyncStorage.setItem(KEY, "1");
}

export function clearOnboarded(): Promise<void> {
  return AsyncStorage.removeItem(KEY);
}
