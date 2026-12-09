import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import { Logo } from "@/components/Logo";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";

const kakaoLogo = require("../../../assets/images/brand/kakao.svg");
const appleLogo = require("../../../assets/images/brand/apple.svg");

// 카카오·Apple 로그인 버튼은 각 사 브랜드 가이드의 색을 따라야 해서 디자인 토큰을 쓰지 않는다.
const KAKAO_YELLOW = "#FEE500";
const KAKAO_LABEL = "#191919";

/** 0.1.2 소셜 로그인. 실제 카카오·Apple 로그인은 연동 전이라 바로 서비스 소개로 넘어간다. */
export default function LoginScreen() {
  const next = () => router.replace("/intro");
  return (
    <Screen
      background="bg-neutral-primary"
      footer={
        <>
          <Text variant="caption1_r_10" color="fg-neutral-tertiary" align="center">
            {"하단 버튼으로 로그인하면\n개인정보처리방침 및 이용약관에 동의하는 것으로 간주합니다."}
          </Text>
          <PressableScale
            accessibilityRole="button"
            onPress={next}
            style={[styles.social, { backgroundColor: KAKAO_YELLOW }]}
          >
            <Image source={kakaoLogo} style={styles.kakao} contentFit="contain" />
            <Text variant="title5_b_16" color="fg-neutral-primary">
              카카오로 계속하기
            </Text>
          </PressableScale>
          <PressableScale
            accessibilityRole="button"
            onPress={next}
            style={[styles.social, { backgroundColor: tokens.palette["common-black"] }]}
          >
            <Image source={appleLogo} style={styles.apple} contentFit="contain" />
            <Text variant="title5_b_16" color="fg-inverse-primary">
              Apple로 계속하기
            </Text>
          </PressableScale>
        </>
      }
    >
      <Animated.View entering={enterStagger(0)} style={styles.center}>
        <Logo width={156} />
        <Text variant="title4_b_18" align="center">
          {"흘려보낸 시간을\n돈으로 보여 드릴게요"}
        </Text>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: tokens.spacing[24] },
  social: {
    height: 56,
    flexDirection: "row",
    gap: tokens.spacing[8],
    borderRadius: tokens.radius[16],
    alignItems: "center",
    justifyContent: "center",
  },
  kakao: { width: 20, height: 20, tintColor: KAKAO_LABEL },
  apple: { width: 17, height: 20 },
});
