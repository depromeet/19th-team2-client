import type { ErrorResponse } from "@/api/generated/types.gen";

/** 서버가 돌려준 에러. code는 서버 ErrorCode 이름이다 (예: AUTH_KAKAO_INVALID_TOKEN). */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Call<T> = Promise<{
  data?: { success: boolean; result?: T | null };
  error?: unknown;
  response?: Response;
}>;

const isErrorResponse = (value: unknown): value is ErrorResponse =>
  typeof value === "object" && value !== null && "code" in value && "message" in value;

async function settle<T>(call: Call<T>) {
  const { data, error, response } = await call;
  if (error !== undefined || !data?.success) {
    const status = response?.status ?? 0;
    if (isErrorResponse(error)) throw new ApiError(status, error.code, error.message);
    // 응답이 없으면 네트워크 오류다
    throw new ApiError(status, status ? "UNKNOWN" : "NETWORK", "서버에 연결하지 못했어요");
  }
  return data;
}

/** 모든 응답이 { success, result } 봉투에 싸여 오므로 result만 꺼낸다. 실패하면 ApiError를 던진다. */
export async function unwrap<T>(call: Call<T>): Promise<T> {
  const data = await settle(call);
  if (data.result == null) throw new ApiError(0, "EMPTY_RESULT", "응답에 결과가 없어요");
  return data.result;
}

/** 로그아웃·탈퇴처럼 result가 없는 응답용 */
export async function unwrapVoid(call: Call<unknown>): Promise<void> {
  await settle(call);
}
