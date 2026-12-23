import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { Link, router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ApiError } from "@/api/unwrap";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { Toast, useToast } from "@/components/Toast";
import { kakaoAvailable } from "@/features/auth/kakao";
import { signInWithKakao } from "@/features/auth/session";
import { Brand } from "@/features/onboarding/Brand";
import { isOnboarded } from "@/features/onboarding/onboardingState";
import { useSettings } from "@/features/settings/SettingsProvider";

const kakaoLogo = require("../../../assets/images/brand/kakao.svg");
const appleLogo = require("../../../assets/images/brand/apple.svg");

// 카카오 버튼 색은 카카오 브랜드 가이드 값이라 디자인 토큰에 없다
const KAKAO_YELLOW = "#FEE500";

// SDK가 취소를 따로 구분된 코드로 넘기지 않아 메시지로 알아본다 (iOS ClientFailed.Cancelled, Android ClientErrorCause.Cancelled)
const isCancelled = (error: unknown) => error instanceof Error && /cancel/i.test(error.message);

const failureMessage = (error: unknown) => {
  if (error instanceof ApiError && error.code === "NETWORK") return "인터넷 연결을 확인해 주세요";
  return "카카오 로그인에 실패했어요";
};

/**
 * 0.1.2 소셜 로그인.
 * 카카오 SDK가 없는 Expo Go·키 없이 만든 빌드에서는 UI 작업을 할 수 있게 예전처럼 바로 권한 안내로 넘어간다.
 * Apple 로그인은 서버 API가 아직 없어 같은 방식으로 넘어간다.
 */
export default function LoginScreen() {
  const toast = useToast();
  const { setHourlyWage, connectServer } = useSettings();
  const [pending, setPending] = useState(false);
  const skip = () => router.replace("/permissions");

  const loginKakao = async () => {
    if (!kakaoAvailable) return skip();
    if (pending) return;
    setPending(true);
    try {
      const { hasProfile, hourlyRateKrw } = await signInWithKakao();
      // 가입자라도 이 기기에서 온보딩(앱 선택·권한)을 끝내지 않았으면 온보딩부터 지난다. 시급은 서버 값으로 채운다
      if (hasProfile && (await isOnboarded())) {
        connectServer().catch(() => {});
        return router.replace("/dashboard");
      }
      if (hourlyRateKrw !== undefined) setHourlyWage(hourlyRateKrw);
      router.replace("/permissions");
    } catch (error) {
      // 개발 빌드에서는 어느 단계(카카오 SDK·서버)에서 실패했는지 Metro 로그로 볼 수 있게 남긴다
      if (__DEV__)
        console.warn(
          "[kakao-login]",
          error instanceof ApiError ? `${error.status} ${error.code} ${error.message}` : error,
        );
      if (!isCancelled(error)) toast.show({ icon: "alert", text: failureMessage(error) });
    } finally {
      setPending(false);
    }
  };

  return (
    <View style={styles.flex}>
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
              onPress={loginKakao}
              disabled={pending}
              style={[styles.social, { backgroundColor: KAKAO_YELLOW }]}
            >
              <Image source={kakaoLogo} style={styles.kakao} contentFit="contain" />
              <Text variant="body1_m_16" color="gray-800">
                카카오로 로그인하기
              </Text>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              onPress={skip}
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
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
