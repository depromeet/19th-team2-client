import { Easing, FadeIn, FadeInDown } from "react-native-reanimated";

/**
 * 앱 공통 모션. 튕기는 스프링 대신 짧은 ease-out으로 통일한다 (과한 움직임 피드백 반영).
 */
export const EASE_OUT = Easing.out(Easing.cubic);
export const DURATION = { fast: 150, base: 220, slow: 300 } as const;

/** 살짝(8px) 올라오며 나타난다. index로 순서대로 */
export const enterStagger = (index: number, baseDelay = 40) =>
  FadeInDown.duration(DURATION.slow)
    .delay(baseDelay + index * 40)
    .easing(EASE_OUT)
    .withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] });

/** 제자리에서 서서히 나타난다 (모달 카드, 배지, 체크 등) */
export const fadeIn = (delay = 0) => FadeIn.duration(DURATION.base).delay(delay);
