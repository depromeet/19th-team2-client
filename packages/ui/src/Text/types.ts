import type { ColorToken, TypographyVariant } from "@team2/shared";
import type { ReactNode } from "react";

/** 글자 색은 fg 토큰만 쓴다. */
export type TextColor = Extract<ColorToken, `fg-${string}`>;

/** 웹·앱 공통 props. 크기·행간·자간·굵기는 variant(Figma 텍스트 스타일)로만 정한다. */
export type TextProps = {
  variant: TypographyVariant;
  color?: TextColor;
  align?: "left" | "center" | "right";
  children: ReactNode;
};
