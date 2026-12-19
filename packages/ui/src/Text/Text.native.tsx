import { tokens } from "@team2/shared";
import { Text as RNText } from "react-native";
import { fontFamilyByWeight } from "../font";
import { resolveColor, type TextProps } from "./types";

type NativeTextProps = TextProps & {
  numberOfLines?: number;
};

export function Text({
  variant,
  color = "fg-neutral-primary",
  align,
  children,
  numberOfLines,
}: NativeTextProps) {
  const style = tokens.typography[variant];
  return (
    <RNText
      numberOfLines={numberOfLines}
      style={{
        // 커스텀 폰트는 굵기마다 파일이 달라서 fontWeight 대신 fontFamily로 굵기를 고른다 (Android는 fontWeight를 주면 시스템 폰트로 바뀔 수 있다).
        fontFamily: fontFamilyByWeight[style.fontWeight],
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        color: resolveColor(color),
        textAlign: align,
      }}
    >
      {children}
    </RNText>
  );
}
