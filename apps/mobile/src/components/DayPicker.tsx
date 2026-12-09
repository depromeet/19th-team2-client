import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Pressable, StyleSheet, View } from "react-native";

// HandOff 기준 월요일부터 보여 준다. 값은 Date#getDay와 같이 0=일 ... 6=토.
const DAYS = [
  { value: 1, label: "월" },
  { value: 2, label: "화" },
  { value: 3, label: "수" },
  { value: 4, label: "목" },
  { value: 5, label: "금" },
  { value: 6, label: "토" },
  { value: 0, label: "일" },
];

type DayPickerProps = {
  value: number[];
  onChange: (days: number[]) => void;
};

export function DayPicker({ value, onChange }: DayPickerProps) {
  const toggle = (day: number) =>
    onChange(value.includes(day) ? value.filter((d) => d !== day) : [...value, day].sort());
  return (
    <View style={styles.row}>
      {DAYS.map(({ value: day, label }) => {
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
              variant="body1_m_14"
              color={selected ? "fg-brand-primary" : "fg-neutral-tertiary"}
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
  row: { flexDirection: "row", gap: tokens.spacing[4] },
  day: {
    flex: 1,
    height: 36,
    borderRadius: tokens.radius[8],
    alignItems: "center",
    justifyContent: "center",
  },
  idle: { backgroundColor: tokens.palette["gray-70"] },
  selected: { backgroundColor: tokens.palette["primary-100"] },
});
