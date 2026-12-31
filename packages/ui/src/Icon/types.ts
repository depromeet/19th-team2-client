import type { ColorToken, PaletteToken } from "@team2/shared";

const iconSizes = {
  // Figma 디자인 시스템 icon 섹션
  clock: 28,
  bell: 28,
  refresh: 20,
  "check-muted": 16,
  "check-inverse": 16,
  // Figma Icon 페이지(Tabler Icons) 24px 세트
  home: 24,
  "home-solid": 24,
  apps: 24,
  "apps-solid": 24,
  flag: 24,
  "flag-solid": 24,
  my: 24,
  "my-solid": 24,
  "arrow-left": 24,
  "chevron-down": 24,
  "chevron-right": 24,
  minus: 24,
  plus: 24,
  power: 24,
  x: 24,
  check: 24,
  trash: 24,
  help: 24,
  // 최종 MVP 시안 (토스트·빈 상태·미션)
  alert: 20,
  "check-circle": 20,
  delete: 20,
  "alert-solid": 28,
  play: 24,
  arrows: 24,
  "arrow-down": 20,
  "clock-lg": 48,
  // 최종 MVP 마이페이지
  "bell-solid": 24,
  "bell-fill": 24,
  "alarm-solid": 24,
  "camera-solid": 24,
  /** 체크 모양이 뚫린 원 (Figma check). 뚫린 곳으로 뒤 바탕이 보인다 */
  "check-fill": 24,
  /** 기본 프로필 (두 가지 색이라 color 없이 쓴다) */
  avatar: 80,
  /** top-nav 뒤로가기 (Figma arrow-left: 얇은 꺾쇠) */
  back: 24,
  // ver 1.0.4 영수증·사진 권한
  download: 24,
  expand: 24,
  reduction: 24,
  "image-solid": 24,
} as const;

export type IconName = keyof typeof iconSizes;

export type IconProps = {
  name: IconName;
  /** px. 생략하면 Figma 원본 크기 */
  size?: number;
  /** 아이콘 색. 생략하면 svg 원본 색 (앱에서만 적용) */
  color?: ColorToken | PaletteToken;
};

/** Figma 원본 크기 (px) */
export const iconSize: Record<IconName, number> = iconSizes;
