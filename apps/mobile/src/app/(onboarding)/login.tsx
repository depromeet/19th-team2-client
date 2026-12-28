import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { Link, router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { ApiError } from "@/api/unwrap";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { Toast, useToast } from "@/components/Toast";
import { trackOnboardingStart } from "@/features/analytics/AnalyticsBridge";
import { track } from "@/features/analytics/analytics";
import { appleAvailable, appleSupported } from "@/features/auth/apple";
import { kakaoAvailable } from "@/features/auth/kakao";
import { type SignInResult, signInWithApple, signInWithKakao } from "@/features/auth/session";
import { Brand } from "@/features/onboarding/Brand";
import { isOnboarded, lastStep } from "@/features/onboarding/onboardingState";
import { useSettings } from "@/features/settings/SettingsProvider";

const kakaoLogo = require("../../../assets/images/brand/kakao.svg");
const appleLogo = require("../../../assets/images/brand/apple.svg");

// 카카오 버튼 색은 카카오 브랜드 가이드 값이라 디자인 토큰에 없다
const KAKAO_YELLOW = "#FEE500";

// 카카오 SDK는 취소를 따로 구분된 코드로 넘기지 않아 메시지로 알아본다 (iOS ClientFailed.Cancelled, Android ClientErrorCause.Cancelled)
// Apple은 ERR_REQUEST_CANCELED 코드로 알려 준다
const isCancelled = (error: unknown) =>
  error instanceof Error &&
  (/cancel/i.test(error.message) || ("code" in error && error.code === "ERR_REQUEST_CANCELED"));

/**
 * 0.1.2 소셜 로그인.
 * 로그인할 수 없는 Expo Go·키 없이 만든 빌드에서는 UI 작업을 할 수 있게 바로 권한 안내로 넘어간다.
 * Apple 로그인 버튼은 iOS에서만 보인다.
 */
export default function LoginScreen() {
  const toast = useToast();
  const { setHourlyWage, connectServer } = useSettings();
  const [pending, setPending] = useState(false);
  useEffect(() => {
    trackOnboardingStart();
  }, []);
  const skip = async () => router.replace(await lastStep());

  const login = async (available: boolean, signIn: () => Promise<SignInResult>) => {
    if (!available) return skip();
    if (pending) return;
    setPending(true);
    try {
      const { hasProfile, hourlyRateKrw } = await signIn();
      // 가입자라도 이 기기에서 온보딩(앱 선택·권한)을 끝내지 않았으면 온보딩부터 지난다. 시급은 서버 값으로 채운다
      if (hasProfile && (await isOnboarded())) {
        connectServer().catch(() => {});
        return router.replace("/dashboard");
      }
      if (hourlyRateKrw !== undefined) setHourlyWage(hourlyRateKrw);
      router.replace(await lastStep());
    } catch (error) {
      // 개발 빌드에서는 어느 단계(카카오·Apple SDK, 서버)에서 실패했는지 Metro 로그로 볼 수 있게 남긴다
      if (__DEV__)
        console.warn(
          "[login]",
          error instanceof ApiError ? `${error.status} ${error.code} ${error.message}` : error,
        );
      if (!isCancelled(error)) {
        track("app_error", { error_type: "login_failed" });
        toast.show({ icon: "alert", text: "로그인 중 오류가 발생했어요" });
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <View style={styles.flex}>
      <Screen
        footer={
          <>
            <Text variant="caption1_r_10" color="gray-500" align="center">
              {"로그인 시 "}
              <Link href="/terms" style={styles.link}>
                이용약관
              </Link>
              {" 및 "}
              <Link href="/privacy" style={styles.link}>
                개인정보처리방침
              </Link>
              에 동의하게 됩니다.
            </Text>
            <PressableScale
              accessibilityRole="button"
              onPress={() => {
                track("button_click", { button_name: "kakao_login" });
                login(kakaoAvailable, signInWithKakao);
              }}
              disabled={pending}
              style={[styles.social, { backgroundColor: KAKAO_YELLOW }]}
            >
              <Image source={kakaoLogo} style={styles.kakao} contentFit="contain" />
              <Text variant="body1_m_16" color="gray-800">
                카카오로 로그인하기
              </Text>
            </PressableScale>
            {appleSupported && (
              <PressableScale
                accessibilityRole="button"
                onPress={() => {
                  track("button_click", { button_name: "apple_login" });
                  login(appleAvailable, signInWithApple);
                }}
                disabled={pending}
                style={[styles.social, { backgroundColor: tokens.palette["gray-900"] }]}
              >
                <Image source={appleLogo} style={styles.apple} contentFit="contain" />
                <Text variant="body1_m_16" color="gray-50">
                  Apple로 로그인하기
                </Text>
              </PressableScale>
            )}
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
  link: { textDecorationLine: "underline" },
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
  apple: { width: 20, height: 16.5, tintColor: tokens.palette["gray-50"] },
});
