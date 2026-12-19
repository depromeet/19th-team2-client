import { refreshAccessToken } from "@/api/client";
import {
  createProfile,
  getProfile,
  loginWithKakao,
  logout,
  updateProfile,
  withdraw,
} from "@/api/generated/sdk.gen";
import { ApiError, unwrap, unwrapVoid } from "@/api/unwrap";
import { loginWithKakaoSdk, logoutKakaoSdk } from "@/features/auth/kakao";
import { clearTokens, loadTokens, saveTokens } from "@/features/auth/tokenStorage";

/**
 * 앱을 켰을 때 어디로 보낼지.
 * - signedIn: 가입(프로필 생성)까지 마친 사용자
 * - needsProfile: 로그인은 했지만 온보딩을 끝내지 않아 프로필이 없는 사용자
 * - signedOut: 저장된 토큰이 없거나 서버가 거절한 사용자
 * - offline: 토큰은 있지만 서버에 닿지 못했다. 기기에 저장된 설정으로 계속 쓴다
 */
export type SessionState = "signedIn" | "needsProfile" | "signedOut" | "offline";

export async function hasSession(): Promise<boolean> {
  return (await loadTokens()) !== null;
}

/** 카카오로 로그인하고 서버 토큰을 저장한다. 프로필이 이미 있으면 true */
export async function signInWithKakao(): Promise<{ hasProfile: boolean }> {
  const kakaoAccessToken = await loginWithKakaoSdk();
  const result = await unwrap(loginWithKakao({ body: { kakaoAccessToken } }));
  await saveTokens({ accessToken: result.accessToken, refreshToken: result.refreshToken });
  return { hasProfile: result.hasProfile };
}

/** 앱 재실행 때 자동 로그인. access 토큰이 만료됐을 수 있어 먼저 재발급한다. */
export async function restoreSession(): Promise<SessionState> {
  if (!(await hasSession())) return "signedOut";
  const accessToken = await refreshAccessToken();
  if (!accessToken) return (await hasSession()) ? "offline" : "signedOut";
  try {
    await unwrap(getProfile());
    return "signedIn";
  } catch (error) {
    if (error instanceof ApiError && error.code === "MEMBER_PROFILE_NOT_FOUND")
      return "needsProfile";
    if (error instanceof ApiError && error.status === 401) return "signedOut";
    return "offline";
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

/** 서버 세션을 끝내고 기기의 토큰을 지운다. 서버 호출이 실패해도 기기에서는 로그아웃한다. */
export async function signOut(): Promise<void> {
  const tokens = await loadTokens();
  if (tokens) {
    await unwrapVoid(logout({ body: { refreshToken: tokens.refreshToken } })).catch(() => {});
  }
  await clearTokens();
  await logoutKakaoSdk();
}

/** 회원 탈퇴. 서버가 카카오 연결 끊기까지 마친 뒤에만 기기의 토큰을 지운다. 실패하면 ApiError를 던진다. */
export async function deleteAccount(): Promise<void> {
  if (await hasSession()) await unwrapVoid(withdraw());
  await clearTokens();
  await logoutKakaoSdk();
}
