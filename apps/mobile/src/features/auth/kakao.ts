import Constants from "expo-constants";
import { TurboModuleRegistry } from "react-native";

type KakaoCore = typeof import("@react-native-kakao/core");
type KakaoUser = typeof import("@react-native-kakao/user");

// @react-native-kakao는 불러오기만 해도 네이티브 모듈을 찾다가 없으면 예외를 던진다.
// Expo Go에는 이 모듈이 없어서, 모듈이 있을 때만 불러와 UI 작업은 Expo Go로도 할 수 있게 둔다.
const hasNativeModule =
  TurboModuleRegistry.get("RNCKakaoCore") != null &&
  TurboModuleRegistry.get("RNCKakaoUser") != null;

// 네이티브 앱 키는 앱에 그대로 들어가는 공개 값이다. 빌드할 때 KAKAO_NATIVE_APP_KEY로 넣는다 (app.config.ts).
const appKey: unknown = Constants.expoConfig?.extra?.kakaoNativeAppKey;

const core: KakaoCore | null = hasNativeModule ? require("@react-native-kakao/core") : null;
const user: KakaoUser | null = hasNativeModule ? require("@react-native-kakao/user") : null;

/** 카카오 로그인을 쓸 수 있는 빌드인지. Expo Go나 키 없이 만든 빌드에서는 false */
export const kakaoAvailable =
  core !== null && user !== null && typeof appKey === "string" && appKey !== "";

let initialized: Promise<void> | null = null;

const ensureInitialized = () => {
  if (!core || typeof appKey !== "string") throw new Error("카카오 SDK를 쓸 수 없는 빌드예요");
  // 실패한 초기화를 그대로 두면 앱을 다시 켤 때까지 로그인이 계속 실패하므로, 실패하면 다음에 다시 시도한다
  initialized ??= core.initializeKakaoSDK(appKey).catch((error: unknown) => {
    initialized = null;
    throw error;
  });
  return initialized;
};

/** 카카오톡(없으면 카카오계정)으로 로그인하고 카카오 액세스 토큰을 돌려준다. 서버가 이 토큰을 확인한다. */
export async function loginWithKakaoSdk(): Promise<string> {
  await ensureInitialized();
  if (!user) throw new Error("카카오 SDK를 쓸 수 없는 빌드예요");
  const token = await user.login();
  return token.accessToken;
}

/** 기기에 남은 카카오 토큰을 지운다. 서버 세션과는 별개라 초기화까지 포함해 실패해도 무시한다. */
export async function logoutKakaoSdk(): Promise<void> {
  if (!kakaoAvailable || !user) return;
  try {
    await ensureInitialized();
    await user.logout();
  } catch {
    // 탈퇴·로그아웃은 서버와 기기 토큰 정리로 이미 끝났다
  }
}
