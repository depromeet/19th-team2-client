import { tokens } from "@team2/shared";
import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

type ToggleProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
};

const TRACK = 48;
const KNOB = 26;
const PAD = 3;

/** Figma toggle: 48x32, 켜짐은 brand 파랑. 손잡이가 미끄러지고 바탕색이 바뀐다 */
export function Toggle({ value, onChange, accessibilityLabel }: ToggleProps) {
  const progress = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(value ? 1 : 0, { duration: 200 });
  }, [value, progress]);

  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [tokens.palette["gray-300"], tokens.color["bg-brand-solid"]],
    ),
  }));
  const knob = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withSpring(progress.value * (TRACK - KNOB - PAD * 2), {
          damping: 18,
          stiffness: 260,
        }),
      },
    ],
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
    height: 32,
    borderRadius: tokens.radius.pill,
    padding: PAD,
    justifyContent: "center",
  },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-primary"],
    boxShadow: tokens.shadow.normal,
  },
});
