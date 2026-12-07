import type { tokens } from "@team2/shared";

/**
 * 앱에서 굵기별 폰트 파일을 등록할 때 쓰는 이름. apps/mobile이 이 이름으로 폰트를 로드한다.
 * 웹은 next/font가 같은 패밀리의 굵기를 묶어 주므로 쓰지 않는다.
 */
export const fontFamilyByWeight = {
  400: "SpoqaHanSansNeo-Regular",
  500: "SpoqaHanSansNeo-Medium",
  700: "SpoqaHanSansNeo-Bold",
} as const satisfies Record<(typeof tokens.font.weight)[keyof typeof tokens.font.weight], string>;
