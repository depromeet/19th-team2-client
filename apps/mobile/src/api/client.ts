import { client } from "@/api/generated/client.gen";
import { reissueToken } from "@/api/generated/sdk.gen";
import {
  clearTokens,
  currentAccessToken,
  loadTokens,
  saveTokens,
} from "@/features/auth/tokenStorage";

const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "https://api.pauz.cloud";

// 재발급하면 이전 refresh 토큰이 바로 무효가 된다. 동시에 401을 받은 요청들이 각자 재발급하면
// 뒤에 간 요청이 무효 토큰을 보내 로그아웃되므로, 진행 중인 재발급 하나를 함께 기다린다.
let refreshing: Promise<string | null> | null = null;

/** refresh 토큰으로 새 토큰을 받는다. 실패하면 저장된 토큰을 지우고 null을 돌려준다. */
export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= (async () => {
    const tokens = await loadTokens();
    if (!tokens) return null;
    const { data, response } = await reissueToken({
      body: { refreshToken: tokens.refreshToken },
    });
    const result = data?.result;
    if (!result) {
      // 네트워크 오류는 토큰이 아직 유효할 수 있어 지우지 않는다. 서버가 거절했을 때만 지운다
      if (response && response.status === 401) await clearTokens();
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
