import { type ColorToken, type PaletteToken, type TypographyVariant, tokens } from "@team2/shared";
import type { ReactNode } from "react";

/** 글자 색은 fg 토큰을 먼저 쓴다. 최종 시안처럼 Figma가 palette 변수를 바로 쓰면 palette 이름도 받는다. */
export type TextColor = Extract<ColorToken, `fg-${string}`> | PaletteToken;

export function resolveColor(color: ColorToken | PaletteToken): string {
  return color in tokens.color
    ? tokens.color[color as ColorToken]
    : tokens.palette[color as PaletteToken];
}

/** 웹·앱 공통 props. 크기·행간·자간·굵기는 variant(Figma 텍스트 스타일)로만 정한다. */
export type TextProps = {
  variant: TypographyVariant;
  color?: TextColor;
  align?: "left" | "center" | "right";
  children: ReactNode;
};
