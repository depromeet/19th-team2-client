import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { Link, router } from "expo-router";
import { StyleSheet } from "react-native";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { Brand } from "@/features/onboarding/Brand";

const kakaoLogo = require("../../../assets/images/brand/kakao.svg");
const appleLogo = require("../../../assets/images/brand/apple.svg");

// 카카오 버튼 색은 카카오 브랜드 가이드 값이라 디자인 토큰에 없다
const KAKAO_YELLOW = "#FEE500";

/** 0.1.2 소셜 로그인. 실제 카카오·Apple 로그인은 연동 전이라 바로 권한 안내로 넘어간다. */
export default function LoginScreen() {
  const next = () => router.replace("/permissions");
  return (
    <Screen
      background="common-black"
      footer={
        <>
          <Text variant="caption1_r_10" color="gray-300" align="center">
            {"하단 버튼으로 로그인하면\n"}
            <Link href="/privacy" style={styles.link}>
              개인정보처리방침
            </Link>
            {" 및 "}
            <Link href="/terms" style={styles.link}>
              이용약관
            </Link>
            에 동의하는 것으로 간주합니다.
          </Text>
          <PressableScale
            accessibilityRole="button"
            onPress={next}
            style={[styles.social, { backgroundColor: KAKAO_YELLOW }]}
          >
            <Image source={kakaoLogo} style={styles.kakao} contentFit="contain" />
            <Text variant="body1_m_16" color="gray-800">
              카카오로 로그인하기
            </Text>
          </PressableScale>
          <PressableScale
            accessibilityRole="button"
            onPress={next}
            style={[styles.social, { backgroundColor: tokens.palette["white-alpha-1000"] }]}
          >
            <Image source={appleLogo} style={styles.apple} contentFit="contain" />
            <Text variant="body1_m_16" color="gray-800">
              Apple로 로그인하기
            </Text>
          </PressableScale>
        </>
      }
    >
      <Brand />
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { color: tokens.palette["common-white"], textDecorationLine: "underline" },
  social: {
    height: 52,
    flexDirection: "row",
    gap: tokens.spacing[8],
    borderRadius: tokens.radius[16],
    alignItems: "center",
    justifyContent: "center",
  },
  // Figma는 20x20 아이콘 칸 안에 13.3x12.6, 13.3x16.5 로고를 둔다
  kakao: { width: 20, height: 12.6, tintColor: tokens.palette["gray-900"] },
  apple: { width: 20, height: 16.5, tintColor: tokens.palette["gray-900"] },
});
