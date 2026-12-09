import type { ReactNode } from "react";

/** Figma Card(권한 허용): 아이콘·제목·설명과 오른쪽 체크로 선택 여부를 보여주는 카드. */
export type SelectCardProps = {
  title: string;
  description?: string;
  /** 왼쪽 28px 아이콘 자리. 보통 <Icon name="clock" /> */
  icon?: ReactNode;
  selected: boolean;
  onPress?: () => void;
};
