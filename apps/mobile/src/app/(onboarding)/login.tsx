import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";

/** 0.1.2 소셜 로그인. 실제 카카오·Apple 로그인은 연동 전이라 바로 서비스 소개로 넘어간다. */
export default function LoginScreen() {
  const next = () => router.replace("/intro");
  return (
    <Screen
      footer={
        <>
          <Text variant="caption2_r_12" color="fg-neutral-tertiary" align="center">
            {"하단 버튼으로 로그인하면\n개인정보처리방침 및 이용약관에 동의하는 것으로 간주합니다."}
          </Text>
          {/* 카카오·Apple 버튼 색은 각 사의 브랜드 가이드를 따르므로 디자인 토큰을 쓰지 않는다. */}
          <PressableScale
            accessibilityRole="button"
            onPress={next}
            style={[styles.social, { backgroundColor: "#FEE500" }]}
          >
            <Text variant="title5_b_16">카카오로 계속하기</Text>
          </PressableScale>
          <PressableScale
            accessibilityRole="button"
            onPress={next}
            style={[styles.social, { backgroundColor: tokens.palette["common-black"] }]}
          >
            <Text variant="title5_b_16" color="fg-inverse-primary">
              Apple로 계속하기
            </Text>
          </PressableScale>
        </>
      }
    >
      <Animated.View entering={enterStagger(0)} style={styles.center}>
        <View style={styles.logo} />
        <Text variant="head3_b_32">LOGO</Text>
        <Text variant="title4_b_18" align="center">
          {"흘려보낸 시간을\n돈으로 보여 드릴게요"}
        </Text>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: tokens.spacing[16] },
  logo: {
    width: 146,
    height: 146,
    borderRadius: tokens.radius[24],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  social: {
    height: 56,
    borderRadius: tokens.radius[16],
    alignItems: "center",
    justifyContent: "center",
  },
});
