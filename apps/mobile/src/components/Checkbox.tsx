import { tokens } from "@team2/shared";
import { Icon } from "@team2/ui";
import { StyleSheet, View } from "react-native";
import Animated, { ZoomIn, ZoomOut } from "react-native-reanimated";

type CheckboxProps = { checked: boolean; size?: number };

/** Figma Radio/CheckBox(사각): 선택되면 진한 배경에 흰 체크가 톡 튀어나온다. 누르는 영역은 감싸는 행이 맡는다. */
export function Checkbox({ checked, size = 24 }: CheckboxProps) {
  return (
    <View style={[styles.box, { width: size, height: size }, styles.unchecked]}>
      {checked ? (
        <Animated.View
          entering={ZoomIn.springify().damping(14)}
          exiting={ZoomOut.duration(120)}
          style={[styles.fill, { borderRadius: tokens.radius[8] }]}
        >
          <Icon name="check" size={size * 0.75} color="fg-inverse-primary" />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: tokens.radius[8],
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  unchecked: {
    borderWidth: tokens.stroke["1_5"],
    borderColor: tokens.color["border-neutral-tertiary"],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  fill: {
    position: "absolute",
    top: -2,
    right: -2,
    bottom: -2,
    left: -2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color["fg-neutral-primary"],
  },
});
