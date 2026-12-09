import { tokens } from "@team2/shared";
import { Pressable, StyleSheet, View } from "react-native";

type ToggleProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
};

/** Figma toggle: 48x32, 켜짐은 brand 파랑 */
export function Toggle({ value, onChange, accessibilityLabel }: ToggleProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPress={() => onChange(!value)}
      style={[styles.track, value ? styles.on : styles.off]}
    >
      <View style={[styles.knob, value ? styles.knobOn : styles.knobOff]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 48,
    height: 32,
    borderRadius: tokens.radius.pill,
    padding: 3,
    justifyContent: "center",
  },
  on: { backgroundColor: tokens.color["bg-brand-solid"] },
  off: { backgroundColor: tokens.palette["gray-300"] },
  knob: {
    width: 26,
    height: 26,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-primary"],
    boxShadow: tokens.shadow.normal,
  },
  knobOn: { alignSelf: "flex-end" },
  knobOff: { alignSelf: "flex-start" },
});
