import * as AppleAuthentication from "expo-apple-authentication";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";

/** Apple 로그인 버튼을 보여 줄 기기인지. 네이티브 Apple 로그인은 iOS에만 있다 */
export const appleSupported = Platform.OS === "ios";

/**
 * 서버에 보낼 수 있는 Apple 토큰을 받는 빌드인지.
 * Expo Go에서 받은 토큰은 번들 ID가 Expo Go 것이라 서버가 거절한다.
 */
export const appleAvailable =
  appleSupported && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

export type AppleCredential = { identityToken: string; authorizationCode: string };

/** Apple로 로그인하고 서버가 확인할 토큰과 코드를 돌려준다. 서버가 쓰지 않는 이름·이메일은 요청하지 않는다. */
export async function loginWithAppleSdk(): Promise<AppleCredential> {
  const { identityToken, authorizationCode } = await AppleAuthentication.signInAsync();
  if (!identityToken || !authorizationCode) throw new Error("Apple이 로그인 토큰을 주지 않았어요");
  return { identityToken, authorizationCode };
}
