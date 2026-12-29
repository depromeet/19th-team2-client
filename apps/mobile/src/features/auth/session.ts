import { isRejected, refreshAccessToken } from "@/api/client";
import {
  createProfile,
  getProfile,
  loginWithApple,
  loginWithKakao,
  loginWithTemporaryCode,
  logout,
  updateProfile,
  withdraw,
} from "@/api/generated/sdk.gen";
import type { SocialLoginResponse } from "@/api/generated/types.gen";
import { ApiError, unwrap, unwrapVoid } from "@/api/unwrap";
import { clearRestrictionLinks } from "@/features/app-limit/api/restrictions";
import { loginWithAppleSdk } from "@/features/auth/apple";
import { loginWithKakaoSdk, logoutKakaoSdk } from "@/features/auth/kakao";
import { clearProvider, type LoginProvider, rememberProvider } from "@/features/auth/loginProvider";
import { clearTokens, loadTokens, saveTokens } from "@/features/auth/tokenStorage";
import { clearOnboarded } from "@/features/onboarding/onboardingState";

/**
 * 앱을 켰을 때 어디로 보낼지.
 * - signedIn: 가입(프로필 생성)까지 마친 사용자
 * - needsProfile: 로그인은 했지만 온보딩을 끝내지 않아 프로필이 없는 사용자
 * - signedOut: 저장된 토큰이 없거나 서버가 거절한 사용자
 * - offline: 토큰은 있지만 서버에 닿지 못했다. 기기에 저장된 설정으로 계속 쓴다
 */
export type SessionState = "signedIn" | "needsProfile" | "signedOut" | "offline";

/** 자동 로그인 결과. 프로필이 있으면 서버에 저장된 시급을 함께 돌려줘 기기 설정이 비었을 때 채운다 */
export type RestoredSession = { state: SessionState; hourlyRateKrw?: number };

export async function hasSession(): Promise<boolean> {
  return (await loadTokens()) !== null;
}

/** 로그인 결과. 프로필이 이미 있으면 다시 온보딩할 때 쓰도록 서버의 시급을 함께 준다(못 읽으면 비워 둔다) */
export type SignInResult = { hasProfile: boolean; hourlyRateKrw?: number };

/** 카카오로 로그인하고 서버 토큰을 저장한다. */
export async function signInWithKakao(): Promise<SignInResult> {
  const kakaoAccessToken = await loginWithKakaoSdk();
  return finishSignIn("kakao", await unwrap(loginWithKakao({ body: { kakaoAccessToken } })));
}

/** Apple로 로그인하고 서버 토큰을 저장한다. authorizationCode는 5분 안에 한 번만 쓸 수 있어 바로 보낸다. */
export async function signInWithApple(): Promise<SignInResult> {
  const body = await loginWithAppleSdk();
  return finishSignIn("apple", await unwrap(loginWithApple({ body })));
}

/**
 * 서버에 미리 등록한 코드로 로그인한다. 카카오 추가 인증을 받을 수 없는 스토어 심사용이다.
 * 응답에 가입 여부가 없어서 프로필을 읽어 확인한다.
 */
export async function signInWithCode(code: string): Promise<SignInResult> {
  const { accessToken } = await unwrap(loginWithTemporaryCode({ body: { code } }));
  await saveTokens({ accessToken });
  await clearProvider();
  try {
    const profile = await unwrap(getProfile());
    return { hasProfile: true, hourlyRateKrw: profile.hourlyRateKrw };
  } catch (error) {
    if (error instanceof ApiError && error.code === "MEMBER_PROFILE_NOT_FOUND")
      return { hasProfile: false };
    await clearTokens();
    throw error;
  }
}

async function finishSignIn(
  provider: LoginProvider,
  result: SocialLoginResponse,
): Promise<SignInResult> {
  await saveTokens({ accessToken: result.accessToken, refreshToken: result.refreshToken });
  await rememberProvider(provider);
  if (!result.hasProfile) return { hasProfile: false };
  const profile = await unwrap(getProfile()).catch(() => null);
  return { hasProfile: true, hourlyRateKrw: profile?.hourlyRateKrw };
}

/**
 * 앱 재실행 때 자동 로그인. access 토큰이 만료됐을 수 있어 먼저 재발급한다.
 * 재발급할 수 없는 코드 로그인은 가진 토큰을 그대로 쓰고, 만료됐으면 프로필 조회가 401로 끝나 로그아웃된다.
 */
export async function restoreSession(): Promise<RestoredSession> {
  const saved = await loadTokens();
  if (!saved) return { state: "signedOut" };
  const accessToken = saved.refreshToken ? await refreshAccessToken() : saved.accessToken;
  // 재발급이 거절되면 refreshAccessToken이 토큰을 지운다. 토큰이 남아 있으면 서버에 닿지 못한 것이다
  if (!accessToken) return { state: (await hasSession()) ? "offline" : "signedOut" };
  try {
    const profile = await unwrap(getProfile());
    return { state: "signedIn", hourlyRateKrw: profile.hourlyRateKrw };
  } catch (error) {
    if (error instanceof ApiError && error.code === "MEMBER_PROFILE_NOT_FOUND")
      return { state: "needsProfile" };
    // 응답이 없을 때만 오프라인으로 본다. 4xx(탈퇴한 회원 등)는 토큰을 지우고 다시 로그인하게 한다
    if (error instanceof ApiError && isRejected(error.status)) {
      await clearTokens();
      return { state: "signedOut" };
    }
    return { state: "offline" };
  }
}

/**
 * 온보딩 끝에 시급으로 프로필을 만들어 가입을 마친다.
 * 같은 사용자가 온보딩을 다시 지나 다른 시급으로 보내면 서버가 409를 돌려주므로 그때는 시급만 고친다.
 */
export async function completeSignUp(hourlyRateKrw: number): Promise<void> {
  try {
    await unwrap(createProfile({ body: { hourlyRateKrw } }));
  } catch (error) {
    if (!(error instanceof ApiError && error.code === "MEMBER_PROFILE_ALREADY_EXISTS")) throw error;
    await unwrap(updateProfile({ body: { hourlyRateKrw } }));
  }
}

/**
 * 서버 세션을 끝내고 기기의 토큰을 지운다. 서버 호출이 실패해도 기기에서는 로그아웃한다.
 * 다음에 로그인하는 사람이 온보딩부터 지나도록 완료 표시도 지운다(고른 앱 같은 설정은 남겨 다시 쓸 수 있게 한다).
 */
export async function signOut(): Promise<void> {
  const tokens = await loadTokens();
  if (tokens?.refreshToken) {
    await unwrapVoid(logout({ body: { refreshToken: tokens.refreshToken } })).catch(() => {});
  }
  await clearTokens();
  // 앱과 서버 제한의 짝은 이 계정 것이라, 다른 계정으로 로그인하면 새로 만들어야 한다
  await clearRestrictionLinks();
  await clearOnboarded().catch(() => {});
  await clearProvider();
  await logoutKakaoSdk();
}

/**
 * 회원 탈퇴. 서버가 카카오·Apple 연결 끊기까지 마친 뒤에만 기기의 토큰을 지운다. 실패하면 ApiError를 던진다.
 * 기기 설정(시급·고른 앱·기록)은 SettingsProvider가 들고 있어서 화면에서 reset()으로 지운다.
 */
export async function deleteAccount(): Promise<void> {
  if (await hasSession()) await unwrapVoid(withdraw());
  await clearTokens();
  await clearRestrictionLinks();
  await clearOnboarded().catch(() => {});
  await clearProvider();
  await logoutKakaoSdk();
}
