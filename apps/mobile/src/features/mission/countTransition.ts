import type { EasingFunction, EasingFunctionFactory } from "react-native-reanimated";
import { withDelay, withTiming } from "react-native-reanimated";

type Options = {
  /** 움직이는 거리 (px). 들어올 때는 아래에서, 나갈 때는 위로 */
  distance: number;
  duration: number;
  easing: EasingFunction | EasingFunctionFactory;
  delay?: number;
  /** 시작(들어올 때)·끝(나갈 때) 크기 */
  scale?: number;
};

/** 바뀐 숫자가 아래에서 살짝 올라오며 나타난다. Animated.View의 entering에 넣는다 */
export function numberEnter({ distance, duration, easing, delay = 0, scale = 1 }: Options) {
  return () => {
    "worklet";
    const timing = (to: number) => withDelay(delay, withTiming(to, { duration, easing }));
    return {
      initialValues: { opacity: 0, transform: [{ translateY: distance }, { scale }] },
      animations: {
        opacity: timing(1),
        transform: [{ translateY: timing(0) }, { scale: timing(1) }],
      },
    };
  };
}

/** 이전 숫자가 위로 살짝 빠지며 사라진다. Animated.View의 exiting에 넣는다 */
export function numberExit({ distance, duration, easing, scale = 1 }: Options) {
  return () => {
    "worklet";
    const timing = (to: number) => withTiming(to, { duration, easing });
    return {
      initialValues: { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] },
      animations: {
        opacity: timing(0),
        transform: [{ translateY: timing(-distance) }, { scale: timing(scale) }],
      },
    };
  };
}
