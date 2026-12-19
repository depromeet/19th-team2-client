import { tokens } from "@team2/shared";
import { Icon, type IconName, Text } from "@team2/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EASE_OUT } from "@/components/motion";

export type ToastMessage = {
  icon: Extract<IconName, "alert" | "check-circle" | "delete">;
  text: string;
  /** Figma: 미션 제외 토스트만 gray/900 바탕 */
  dark?: boolean;
};

const SHOW_MS = 2000;

/** 잠깐 보여 줄 토스트 상태. show를 다시 부르면 시간이 처음부터 다시 흐른다 */
export function useToast(duration = SHOW_MS) {
  const [message, setMessage] = useState<ToastMessage | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback(
    (next: ToastMessage) => {
      if (timer.current) clearTimeout(timer.current);
      setMessage(next);
      timer.current = setTimeout(() => setMessage(null), duration);
    },
    [duration],
  );
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return { message, show };
}

/** 최종 MVP 시안의 토스트 (Figma toast type=default). 화면 위 상단바 높이에 뜬다 */
export function Toast({ message }: { message: ToastMessage | null }) {
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { top: insets.top + tokens.spacing[4] }]}>
      <Animated.View
        key={message.text}
        entering={FadeInUp.duration(220).easing(EASE_OUT)}
        exiting={FadeOutUp.duration(180)}
        style={[styles.toast, message.dark && styles.toastDark]}
        accessibilityLiveRegion="polite"
      >
        <Icon name={message.icon} />
        {/* Figma 글자는 primary/100→gray/100 가로 그라데이션. RN 글자에는 그라데이션을 못 넣어 시작 색을 쓴다 */}
        <Text variant="body1_m_16" color="primary-100" align="center">
          {message.text}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, alignItems: "center", zIndex: 10 },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[6],
    paddingVertical: tokens.spacing[12],
    paddingLeft: tokens.spacing[12],
    paddingRight: tokens.spacing[16],
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["gray-800"],
    experimental_backgroundImage: `linear-gradient(90deg, ${tokens.palette["primary-alpha-300"]} 0%, ${tokens.palette["primary-alpha-50"]} 100%)`,
  },
  toastDark: { backgroundColor: tokens.palette["gray-900"] },
});
