import { tokens } from "@team2/shared";
import { StyleSheet, View } from "react-native";

type PageDotsProps = { count: number; index: number };

/** Figma progress bar: 지금 단계는 20x8 흰색, 나머지는 8x8 gray/500 */
export function PageDots({ count, index }: PageDotsProps) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${count}단계 중 ${index + 1}단계`}>
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: 점은 위치 자체가 의미라 순서가 바뀌지 않는다.
        <View key={i} style={[styles.dot, i === index && styles.active]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[4],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: tokens.radius[4],
    backgroundColor: tokens.palette["gray-500"],
  },
  active: { width: 20, backgroundColor: tokens.palette["common-white"] },
});
