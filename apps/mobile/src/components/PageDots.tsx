import { tokens } from "@team2/shared";
import { StyleSheet, View } from "react-native";

type PageDotsProps = { count: number; index: number };

/** Figma pagination: 현재 페이지는 20x8, 나머지는 8x8 */
export function PageDots({ count, index }: PageDotsProps) {
  return (
    <View style={styles.row} accessibilityLabel={`${count}쪽 중 ${index + 1}쪽`}>
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: 점은 위치 자체가 의미라 순서가 바뀌지 않는다.
        <View key={i} style={[styles.dot, i === index && styles.active]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: tokens.spacing[4], alignItems: "center" },
  dot: {
    width: 8,
    height: 8,
    borderRadius: tokens.radius[4],
    backgroundColor: tokens.palette["gray-200"],
  },
  active: { width: 20, backgroundColor: tokens.color["fg-neutral-primary"] },
});
