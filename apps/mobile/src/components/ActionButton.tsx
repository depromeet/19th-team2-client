import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { ReactNode } from "react";
import { type StyleProp, StyleSheet, type ViewStyle } from "react-native";
import { PressableScale } from "@/components/PressableScale";

type ActionButtonProps = {
  label?: string;
  /** Figma button type. primary=보라, alpha=반투명 흰색, warning=빨강 */
  type?: "primary" | "alpha" | "warning";
  onPress: () => void;
  /** 아이콘만 있는 버튼 (icon-only=true, 52x52) */
  icon?: ReactNode;
  accessibilityLabel?: string;
  flex?: boolean;
  /** Figma status=disabled: 흐린 바탕 + gray/500 글자 */
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

const fills = {
  primary: { backgroundColor: tokens.palette["primary-500"] },
  alpha: { backgroundColor: tokens.palette["white-alpha-100"] },
  warning: { backgroundColor: tokens.palette["red-600"] },
} as const;

/** 최종 MVP 시안의 버튼 (Figma default: 높이 52, 반경 16, body1_m) */
export function ActionButton({
  label,
  type = "primary",
  onPress,
  icon,
  accessibilityLabel,
  flex = false,
  disabled = false,
  style,
  children,
}: ActionButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={[
        styles.button,
        icon ? styles.iconOnly : null,
        disabled ? styles.disabled : fills[type],
        flex && styles.flex,
        style,
      ]}
    >
      {children}
      {icon ?? (
        <Text
          variant="body1_m_16"
          color={disabled ? "gray-500" : type === "alpha" ? "gray-50" : "primary-50"}
        >
          {label}
        </Text>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  iconOnly: { width: 52, paddingHorizontal: 0 },
  flex: { flex: 1 },
  disabled: { backgroundColor: tokens.palette["white-alpha-50"] },
});
