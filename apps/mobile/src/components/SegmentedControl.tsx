import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { DURATION, EASE_OUT } from "@/components/motion";

type SegmentedControlProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** 대시보드 일·주·월 탭: 선택 표시가 옆으로 미끄러진다 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const segment = width / options.length;
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withTiming(index * segment, { duration: DURATION.base, easing: EASE_OUT });
  }, [index, segment, x]);

  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={styles.wrap} onLayout={(e) => setWidth(e.nativeEvent.layout.width - PAD * 2)}>
      {width > 0 ? (
        <Animated.View style={[styles.indicator, { width: segment }, indicator]} />
      ) : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={styles.segment}
          >
            <Text
              variant={selected ? "sub4_b_14" : "body1_m_14"}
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

const PAD = 4;

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    padding: PAD,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  indicator: {
    position: "absolute",
    top: PAD,
    bottom: PAD,
    left: PAD,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["fg-neutral-primary"],
  },
  segment: { flex: 1, height: 44, alignItems: "center", justifyContent: "center" },
});
