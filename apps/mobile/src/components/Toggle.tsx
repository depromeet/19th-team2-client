import { tokens } from "@team2/shared";
import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type ToggleProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
};

const TRACK = 48;
const KNOB = 20;
const PAD = 4;

/** 최종 MVP 시안 toggle: 48x28, 꺼짐 gray/600 · 켜짐 primary/400. 손잡이가 미끄러지고 바탕색이 바뀐다 */
export function Toggle({ value, onChange, accessibilityLabel }: ToggleProps) {
  const progress = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(value ? 1 : 0, { duration: 180, easing: Easing.out(Easing.cubic) });
  }, [value, progress]);

  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [tokens.palette["gray-600"], tokens.palette["primary-400"]],
    ),
  }));
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * (TRACK - KNOB - PAD * 2) }],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPress={() => onChange(!value)}
    >
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK,
    height: 28,
    borderRadius: tokens.radius.pill,
    padding: PAD,
    justifyContent: "center",
  },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["common-white"],
  },
});
