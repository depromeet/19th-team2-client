import { tokens } from "@team2/shared";
import { Icon, type IconName, Text } from "@team2/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeInUp, FadeOut, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EASE_OUT } from "@/components/motion";

export type ToastMessage = {
  icon: Extract<IconName, "alert" | "check-circle" | "delete">;
  text: string;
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

/** ver 1.0.3 시안의 토스트 (Figma toast type=default). 화면 위 상단바 높이에 뜬다 */
export function Toast({ message }: { message: ToastMessage | null }) {
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { top: insets.top + tokens.spacing[4] }]}>
      <Animated.View
        key={message.text}
        entering={FadeInUp.duration(220).easing(EASE_OUT)}
        exiting={FadeOutUp.duration(180)}
        style={styles.toast}
        accessibilityLiveRegion="polite"
      >
        <Icon name={message.icon} />
        <Text variant="body2_r_14" color="gray-50" align="center">
          {message.text}
        </Text>
      </Animated.View>
    </View>
  );
}

/** 바텀 시트 바로 위에 뜨는 토스트 (Figma toast type3). BottomSheet의 above에 넣는다 */
export function SheetToast({ message }: { message: ToastMessage | null }) {
  if (!message) return null;
  return (
    <Animated.View
      entering={FadeInDown.duration(220).easing(EASE_OUT)}
      exiting={FadeOut.duration(180)}
      style={[styles.toast, styles.sheetToast]}
      accessibilityLiveRegion="polite"
    >
      <Icon name={message.icon} size={24} />
      <Text variant="body2_r_14" color="gray-50">
        {message.text}
      </Text>
    </Animated.View>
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
    backgroundColor: tokens.palette["gray-700"],
    experimental_backgroundImage: `linear-gradient(90deg, ${tokens.palette["primary-alpha-200"]} 0%, ${tokens.palette["primary-alpha-200"].slice(0, 7)}00 100%)`,
    boxShadow: tokens.shadow.normal,
  },
  sheetToast: {
    height: 48,
    gap: tokens.spacing[12],
    paddingLeft: tokens.spacing[16],
    marginHorizontal: tokens.spacing[8],
    marginBottom: tokens.spacing[24],
  },
});
