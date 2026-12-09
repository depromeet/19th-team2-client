import { tokens } from "@team2/shared";
import type { ReactNode } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";

type CardProps = { children: ReactNode; style?: StyleProp<ViewStyle>; dark?: boolean };

/** 흰 바탕 둥근 카드 (Figma radius 20, padding 20) */
export function Card({ children, style, dark = false }: CardProps) {
  return <View style={[styles.card, dark && styles.dark, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.color["bg-surface-primary"],
    borderRadius: tokens.radius[20],
    padding: tokens.spacing[20],
    gap: tokens.spacing[12],
  },
  dark: { backgroundColor: tokens.color["fg-neutral-primary"] },
});
