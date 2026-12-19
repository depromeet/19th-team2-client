import type { PaletteToken } from "@team2/shared";
import { Icon } from "@team2/ui";

/**
 * Figma check (24): 체크 모양이 뚫린 원. 켜지면 primary/200, 꺼지면 gray/500.
 * 뚫린 체크로 카드 바탕이 비쳐 보인다.
 */
export function CheckCircle({
  checked,
  size = 24,
  color,
}: {
  checked: boolean;
  size?: number;
  /** 토스트처럼 다른 색을 쓰는 곳 */
  color?: PaletteToken;
}) {
  return (
    <Icon name="check-fill" size={size} color={color ?? (checked ? "primary-200" : "gray-500")} />
  );
}
