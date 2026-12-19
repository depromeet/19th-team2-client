import { Text } from "@team2/ui";
import { StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import { Logo } from "@/components/Logo";
import { fadeIn } from "@/components/motion";

/** 스플래시·로그인 가운데의 로고와 소개 문구 */
export function Brand() {
  return (
    <Animated.View entering={fadeIn()} style={styles.brand}>
      <Logo />
      <Text variant="body1_m_16" color="gray-50" align="center">
        당신의 소중한 시간을 되찾는 작은 멈춤
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  brand: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
});
