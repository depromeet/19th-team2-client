import { type ColorToken, tokens } from "@team2/shared";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "../Text/Text";
import type { TextColor } from "../Text/types";
import type { ButtonProps, ButtonVariant } from "./types";

const variantStyle: Record<ButtonVariant, { bg: string; label: TextColor; border?: ColorToken }> = {
  primary: { bg: tokens.color["bg-brand-solid"], label: "fg-inverse-primary" },
  secondary: { bg: tokens.palette["gray-100"], label: "fg-neutral-primary" },
  outline: {
    bg: tokens.color["bg-surface-primary"],
    label: "fg-neutral-primary",
    border: "fg-neutral-primary",
  },
};

type NativeButtonProps = ButtonProps & {
  /** 가로로 나란히 놓을 때 flex: 1로 나눠 갖는다 */
  flex?: boolean;
};

export function Button({ label, onPress, variant = "primary", disabled, flex }: NativeButtonProps) {
  const v = variantStyle[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        flex ? styles.flex : styles.full,
        {
          backgroundColor: disabled ? tokens.color["fg-neutral-disabled"] : v.bg,
          borderColor: v.border ? tokens.color[v.border] : "transparent",
        },
        pressed && !disabled && styles.pressed,
      ]}
    >
      <View pointerEvents="none">
        <Text variant="title5_b_16" color={disabled ? "fg-inverse-secondary" : v.label}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: tokens.radius[16],
    borderWidth: tokens.stroke[1],
    paddingHorizontal: tokens.spacing[16],
    alignItems: "center",
    justifyContent: "center",
  },
  full: { width: "100%" },
  flex: { flex: 1 },
  // Figma에 pressed 상태가 없어 눌림만 알 수 있게 살짝 흐리게 한다.
  pressed: { opacity: 0.85 },
});
