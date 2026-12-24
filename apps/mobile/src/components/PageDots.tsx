import { tokens } from "@team2/shared";
import { StyleSheet, View } from "react-native";

type PageDotsProps = { count: number; index: number };

/** Figma progress bar: 같은 너비의 막대. 지금 단계만 primary/300 */
export function PageDots({ count, index }: PageDotsProps) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${count}단계 중 ${index + 1}단계`}>
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: 막대는 위치 자체가 의미라 순서가 바뀌지 않는다.
        <View key={i} style={[styles.bar, i === index && styles.active]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[4],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["gray-100"],
  },
  active: { backgroundColor: tokens.palette["primary-300"] },
});
