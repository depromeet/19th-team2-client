import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle } from "@/components/CheckCircle";
import { EASE_OUT } from "@/components/motion";
import { tabBarOffset } from "@/components/TabBar";

export type NoticeMessage = {
  title: string;
  description: string;
  /** 완료 체크 아이콘. 실패 안내처럼 아이콘 없는 토스트도 있다 */
  check?: boolean;
};

type NoticeToastProps = {
  message: NoticeMessage | null;
  /** 떠 있는 탭바가 있는 화면이면 탭바 바로 위에 띄운다 */
  aboveTabBar?: boolean;
};

/** 최종 MVP 시안 toast (type=description): 화면 아래에서 올라오는 두 줄 토스트 */
export function NoticeToast({ message, aboveTabBar = false }: NoticeToastProps) {
  const insets = useSafeAreaInsets();
  if (!message) return null;
  const bottom = aboveTabBar
    ? tabBarOffset(insets.bottom) + tokens.spacing[8]
    : Math.max(tokens.spacing[48], insets.bottom + 14);
  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom }]}>
      <Animated.View
        key={message.title}
        entering={FadeInDown.duration(240).easing(EASE_OUT)}
        exiting={FadeOutDown.duration(180)}
        style={styles.toast}
        accessibilityLiveRegion="polite"
      >
        {message.check ? <ToastCheck /> : null}
        <View style={styles.content}>
          <Text variant="body1_m_16" color="gray-50">
            {message.title}
          </Text>
          <Text variant="body2_r_16" color="gray-300">
            {message.description}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

// Figma: primary/50 원, 체크는 뚫려 토스트 바탕이 보인다
function ToastCheck() {
  return <CheckCircle checked color="primary-50" />;
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: tokens.spacing["side-margin"],
    zIndex: 10,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    paddingVertical: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-900"],
    experimental_backgroundImage: `linear-gradient(90deg, ${tokens.palette["primary-alpha-300"]} 0%, ${tokens.palette["primary-alpha-50"]} 100%)`,
  },
  content: { flex: 1, gap: tokens.spacing[4] },
});
