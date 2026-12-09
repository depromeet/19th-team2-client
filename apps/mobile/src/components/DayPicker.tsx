import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Pressable, StyleSheet, View } from "react-native";

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

type DayPickerProps = {
  /** 0=일 ... 6=토 */
  value: number[];
  onChange: (days: number[]) => void;
};

export function DayPicker({ value, onChange }: DayPickerProps) {
  const toggle = (day: number) =>
    onChange(value.includes(day) ? value.filter((d) => d !== day) : [...value, day].sort());
  return (
    <View style={styles.row}>
      {DAY_LABELS.map((label, day) => {
        const selected = value.includes(day);
        return (
          <Pressable
            key={label}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${label}요일`}
            onPress={() => toggle(day)}
            style={[styles.day, selected ? styles.selected : styles.idle]}
          >
            <Text
              variant="sub3_b_14"
              color={selected ? "fg-inverse-primary" : "fg-neutral-tertiary"}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between" },
  day: {
    width: 36,
    height: 36,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  idle: { backgroundColor: tokens.color["bg-surface-secondary"] },
  selected: { backgroundColor: tokens.color["fg-neutral-primary"] },
});
