import * as SecureStore from "expo-secure-store";

/** refreshToken은 소셜 로그인에만 있다. 코드 로그인은 7일짜리 access 토큰 하나만 받는다 */
export type Tokens = { accessToken: string; refreshToken?: string };

const KEY = "pauz.auth.tokens.v1";

// 요청마다 키체인을 읽지 않도록 메모리에 들고 있는다. 처음 한 번만 SecureStore에서 읽는다.
let cached: Tokens | null | undefined;

export async function loadTokens(): Promise<Tokens | null> {
  if (cached !== undefined) return cached;
  const raw = await SecureStore.getItemAsync(KEY).catch(() => null);
  cached = raw ? (JSON.parse(raw) as Tokens) : null;
  return cached;
}

/** 재발급하면 refresh 토큰도 새로 바뀌므로 두 토큰을 항상 함께 덮어쓴다. */
export async function saveTokens(tokens: Tokens): Promise<void> {
  cached = tokens;
  await SecureStore.setItemAsync(KEY, JSON.stringify(tokens));
}

export async function clearTokens(): Promise<void> {
  cached = null;
  await SecureStore.deleteItemAsync(KEY).catch(() => {});
}

export const currentAccessToken = () => cached?.accessToken;
