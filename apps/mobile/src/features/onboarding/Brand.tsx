import { Text } from "@team2/ui";
import { StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import { Logo } from "@/components/Logo";
import { fadeIn } from "@/components/motion";

/** 스플래시·로그인 위쪽의 로고와 소개 문구 */
export function Brand() {
  return (
    <Animated.View entering={fadeIn()} style={styles.brand}>
      <Logo />
      <Text variant="body1_m_16" color="gray-600" align="center">
        당신의 소중한 시간을 되찾는 작은 멈춤
      </Text>
    </Animated.View>
  );
}

// 시안에서 로고는 상태 표시줄 아래 220. Screen 본문의 위 여백 24를 뺀다
const LOGO_TOP = 220 - 24;

const styles = StyleSheet.create({
  brand: { alignItems: "center", paddingTop: LOGO_TOP, gap: 14 },
});
