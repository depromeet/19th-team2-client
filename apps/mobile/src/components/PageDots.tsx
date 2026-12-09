import { tokens } from "@team2/shared";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type PageDotsProps = { count: number; index: number };

/** Figma pagination: 현재 페이지는 20x8, 나머지는 8x8. 바뀔 때 늘어나고 줄어든다 */
export function PageDots({ count, index }: PageDotsProps) {
  return (
    <View style={styles.row} accessibilityLabel={`${count}쪽 중 ${index + 1}쪽`}>
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: 점은 위치 자체가 의미라 순서가 바뀌지 않는다.
        <Dot key={i} active={i === index} />
      ))}
    </View>
  );
}

function Dot({ active }: { active: boolean }) {
  const progress = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(active ? 1 : 0, { duration: 220 });
  }, [active, progress]);
  const style = useAnimatedStyle(() => ({
    width: 8 + progress.value * 12,
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [tokens.palette["gray-200"], tokens.color["fg-neutral-primary"]],
    ),
  }));
  return <Animated.View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: tokens.spacing[4], alignItems: "center" },
  dot: { height: 8, borderRadius: tokens.radius[4] },
});
