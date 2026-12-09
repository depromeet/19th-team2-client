import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { fadeIn } from "@/components/motion";
import { Screen } from "@/components/Screen";

/** 0.1.1 인트로: 로고를 잠깐 보여준 뒤 로그인으로 */
export default function SplashScreen() {
  useEffect(() => {
    const timer = setTimeout(() => router.replace("/login"), 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Screen>
      <View style={styles.center}>
        <Animated.View entering={fadeIn()} style={styles.logo} />
        <Animated.View entering={FadeIn.delay(300).duration(400)} style={styles.texts}>
          <Text variant="head3_b_32">LOGO</Text>
          <Text variant="body2_r_14" color="fg-neutral-tertiary">
            시간은 돈이다
          </Text>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: tokens.spacing[12] },
  texts: { alignItems: "center", gap: tokens.spacing[12] },
  // 로고 시안이 확정되면 이미지로 바꾼다.
  logo: {
    width: 142,
    height: 142,
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
});
