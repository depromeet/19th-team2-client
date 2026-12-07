export type IconName = "clock" | "bell" | "refresh" | "check-muted" | "check-inverse";

export type IconProps = {
  name: IconName;
  /** px. 생략하면 Figma 원본 크기 */
  size?: number;
};

/** Figma 원본 크기 (px) */
export const iconSize: Record<IconName, number> = {
  clock: 28,
  bell: 28,
  refresh: 20,
  "check-muted": 16,
  "check-inverse": 16,
};
