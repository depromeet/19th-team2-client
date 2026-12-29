import { client } from "@/api/generated/client.gen";
import { reissueToken } from "@/api/generated/sdk.gen";
import {
  clearTokens,
  currentAccessToken,
  loadTokens,
  saveTokens,
} from "@/features/auth/tokenStorage";

// .env.example을 복사하면 빈 값(`EXPO_PUBLIC_API_BASE_URL=`)이 들어오므로 빈 문자열도 기본 주소로 바꾼다.
// 빈 주소를 쓰면 요청이 Metro 개발 서버로 가 버린다.
const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || "https://api.pauz.cloud";

/** 서버가 토큰을 거절했다고 볼 응답. 408(시간 초과)·429(요청 과다)는 잠시 뒤 다시 될 수 있어 뺀다 */
export const isRejected = (status: number) =>
  status >= 400 && status < 500 && status !== 408 && status !== 429;

// 재발급하면 이전 refresh 토큰이 바로 무효가 된다. 동시에 401을 받은 요청들이 각자 재발급하면
// 뒤에 간 요청이 무효 토큰을 보내 로그아웃되므로, 진행 중인 재발급 하나를 함께 기다린다.
let refreshing: Promise<string | null> | null = null;

/** refresh 토큰으로 새 토큰을 받는다. 실패하면 저장된 토큰을 지우고 null을 돌려준다. */
export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= (async () => {
    const tokens = await loadTokens();
    if (!tokens) return null;
    // 코드 로그인은 재발급할 수 없어서, access 토큰이 거절되면 다시 로그인해야 한다
    if (!tokens.refreshToken) {
      await clearTokens();
      return null;
    }
    const { data, response } = await reissueToken({
      body: { refreshToken: tokens.refreshToken },
    });
    const result = data?.result;
    if (!result) {
      // 네트워크 오류는 토큰이 아직 유효할 수 있어 지우지 않는다. 서버가 4xx로 거절했을 때만 지운다
      // (만료·위조된 토큰, 다른 기기에서 탈퇴한 계정 등. 401만 보면 400·404에서 로그인 화면으로 돌아가지 못한다)
      if (response && isRejected(response.status)) await clearTokens();
      return null;
    }
    await saveTokens({ accessToken: result.accessToken, refreshToken: result.refreshToken });
    return result.accessToken;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

// access 토큰(1시간)이 만료돼 401이 오면 한 번만 재발급하고 같은 요청을 다시 보낸다.
const authFetch: typeof fetch = async (input, init) => {
  const request = input instanceof Request ? input : new Request(input, init);
  const retry = request.clone();
  const response = await fetch(request);
  if (response.status !== 401 || !request.headers.has("Authorization")) return response;
  const accessToken = await refreshAccessToken();
  if (!accessToken) return response;
  retry.headers.set("Authorization", `Bearer ${accessToken}`);
  return fetch(retry);
};

client.setConfig({
  baseUrl,
  auth: () => currentAccessToken(),
  fetch: authFetch,
});

export { client };
