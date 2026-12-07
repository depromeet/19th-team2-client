import { tokens } from "@team2/shared";
import { Pressable, StyleSheet } from "react-native";
import { Text } from "../Text/Text";
import type { ButtonProps } from "./types";

export function Button({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={[styles.base, disabled ? styles.disabled : styles.enabled]}
    >
      <Text variant="title5_b_16" color={disabled ? "fg-inverse-secondary" : "fg-inverse-primary"}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    width: "100%",
    borderRadius: tokens.radius[16],
    paddingHorizontal: tokens.spacing[16],
    alignItems: "center",
    justifyContent: "center",
  },
  enabled: { backgroundColor: tokens.color["fg-neutral-primary"] },
  disabled: { backgroundColor: tokens.color["fg-neutral-disabled"] },
});
