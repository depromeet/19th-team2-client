import AsyncStorage from "@react-native-async-storage/async-storage";

// 서버 프로필에 로그인 방법이 없어서, 마이페이지의 "연결된 계정"에 쓸 값을 로그인할 때 기기에 남긴다.
const KEY = "pauz.auth.provider.v1";

const LABELS = { kakao: "카카오", apple: "Apple" } as const;
export type LoginProvider = keyof typeof LABELS;

export function rememberProvider(provider: LoginProvider): Promise<void> {
  return AsyncStorage.setItem(KEY, provider).catch(() => {});
}

/** 화면에 보여 줄 로그인 방법 이름. 이 값을 남기기 전에 로그인한 기기에서는 undefined */
export async function loadProviderLabel(): Promise<string | undefined> {
  const saved = await AsyncStorage.getItem(KEY).catch(() => null);
  return saved === "kakao" || saved === "apple" ? LABELS[saved] : undefined;
}

export function clearProvider(): Promise<void> {
  return AsyncStorage.removeItem(KEY).catch(() => {});
}
