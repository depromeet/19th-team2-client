import { tokens } from "@team2/shared";
import { StyleSheet, View } from "react-native";

type StepBarProps = { total: number; current: number };

/** Figma Progress Bar(단계형): 4px 막대를 단계 수만큼 나눈다 */
export function StepBar({ total, current }: StepBarProps) {
  return (
    <View style={styles.row} accessibilityLabel={`${total}단계 중 ${current}단계`}>
      {Array.from({ length: total }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: 단계는 순서 자체가 의미라 바뀌지 않는다.
        <View key={i} style={[styles.bar, i < current && styles.done]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: tokens.spacing[8] },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["gray-200"],
  },
  done: { backgroundColor: tokens.color["fg-neutral-primary"] },
});
