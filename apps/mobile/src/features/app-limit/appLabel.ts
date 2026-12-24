import type { TrackedApp } from "@/features/screen-time/types";

const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;

/** 앱 이름 뒤 조사. 받침을 알 수 없는 이름(영문 등)은 "을(를)"처럼 함께 적는다 */
export function withParticle(name: string, [closed, open]: readonly [string, string]): string {
  const code = name.charCodeAt(name.length - 1);
  if (code < HANGUL_START || code > HANGUL_END) return `${name}${closed}(${open})`;
  return `${name}${(code - HANGUL_START) % 28 > 0 ? closed : open}`;
}

/** 토스트에 넣을 앱 이름. iOS는 앱 이름을 읽을 수 없다 */
export const appLabel = (app: TrackedApp | undefined) => app?.name || "앱";

export const removedMessage = (app: TrackedApp | undefined) =>
  `${withParticle(appLabel(app), ["을", "를"])} 삭제했어요`;

export const addedMessage = (apps: TrackedApp[]) =>
  apps.length > 1
    ? `앱 ${apps.length}개가 추가되었어요`
    : `${withParticle(appLabel(apps[0]), ["이", "가"])} 추가되었어요`;
