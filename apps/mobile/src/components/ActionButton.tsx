import { type PaletteToken, tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { ReactNode } from "react";
import { type StyleProp, StyleSheet, type ViewStyle } from "react-native";
import { PressableScale } from "@/components/PressableScale";

type ActionButtonType = "primary" | "secondary" | "alpha" | "warning";

type ActionButtonProps = {
  label: string;
  type?: ActionButtonType;
  onPress: () => void;
  /** 글자 왼쪽 아이콘 */
  icon?: ReactNode;
  accessibilityLabel?: string;
  flex?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const labels: Record<ActionButtonType, PaletteToken> = {
  primary: "primary-50",
  secondary: "gray-800",
  alpha: "gray-600",
  warning: "gray-50",
};

const fills = {
  primary: { backgroundColor: tokens.palette["primary-400"] },
  secondary: { backgroundColor: tokens.palette["gray-100"] },
  alpha: { backgroundColor: tokens.palette["black-alpha-100"] },
  warning: { backgroundColor: tokens.palette["red-600"] },
} as const;

/** ver 1.0.3 시안의 버튼 (Figma default: 높이 52, 반경 16, body1_m) */
export function ActionButton({
  label,
  type = "primary",
  onPress,
  icon,
  accessibilityLabel = label,
  flex = false,
  disabled = false,
  style,
}: ActionButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={[styles.button, disabled ? styles.disabled : fills[type], flex && styles.flex, style]}
    >
      {icon}
      <Text variant="body1_m_16" color={disabled ? "gray-400" : labels[type]} numberOfLines={1}>
        {label}
      </Text>
    </PressableScale>
  );
}

/** 카드·입력칸 옆에 두는 작은 반투명 버튼 (Figma small alpha: 높이 32, 반경 8) */
export function SmallButton({
  label,
  onPress,
  accessibilityLabel = label,
  style,
}: {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPress={onPress}
      style={[styles.small, style]}
    >
      <Text variant="caption2_r_12" color="gray-600">
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    flexDirection: "row",
    gap: tokens.spacing[4],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    alignItems: "center",
    justifyContent: "center",
  },
  flex: { flex: 1 },
  disabled: { backgroundColor: tokens.palette["gray-200"] },
  small: {
    height: 32,
    paddingHorizontal: tokens.spacing[8],
    borderRadius: tokens.radius[8],
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["black-alpha-100"],
  },
});
