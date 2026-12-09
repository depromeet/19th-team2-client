import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { Logo } from "@/components/Logo";
import { fadeIn } from "@/components/motion";
import { Screen } from "@/components/Screen";

/** 0.1.1 인트로: 로고를 잠깐 보여준 뒤 로그인으로 */
export default function SplashScreen() {
  useEffect(() => {
    const timer = setTimeout(() => router.replace("/login"), 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Screen background="bg-neutral-primary">
      <View style={styles.center}>
        <Animated.View entering={fadeIn()}>
          <Logo width={156} />
        </Animated.View>
        <Animated.View entering={fadeIn(250)}>
          <Text variant="body2_r_14" color="fg-neutral-tertiary">
            흘려보낸 시간을 돈으로 보여 드릴게요
          </Text>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: tokens.spacing[16] },
});
