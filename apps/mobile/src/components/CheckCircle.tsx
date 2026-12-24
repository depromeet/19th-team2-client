import { Icon } from "@team2/ui";

/** Figma check (24): 체크 모양이 뚫린 원. 뚫린 체크로 카드 바탕이 비쳐 보인다 */
export function CheckCircle({ checked, size = 24 }: { checked: boolean; size?: number }) {
  return <Icon name="check-fill" size={size} color={checked ? "primary-300" : "gray-200"} />;
}
