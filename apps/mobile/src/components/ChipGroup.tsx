import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Pressable, StyleSheet, View } from "react-native";

type ChipGroupProps<T extends string | number> = {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
};

/** 빠른 선택 칩 (30분·1시간·2시간·3시간, 일·주·월 탭) */
export function ChipGroup<T extends string | number>({
  options,
  value,
  onChange,
}: ChipGroupProps<T>) {
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.chip, selected ? styles.selected : styles.idle]}
          >
            <Text
              variant="sub3_b_14"
              color={selected ? "fg-inverse-primary" : "fg-neutral-tertiary"}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: tokens.spacing[8] },
  chip: {
    flex: 1,
    height: 40,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  idle: { backgroundColor: tokens.color["bg-surface-secondary"] },
  selected: { backgroundColor: tokens.color["fg-neutral-primary"] },
});
