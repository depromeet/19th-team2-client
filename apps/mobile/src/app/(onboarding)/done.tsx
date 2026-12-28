import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { ActionButton } from "@/components/ActionButton";
import { CheckCircle } from "@/components/CheckCircle";
import { DetailNav } from "@/components/DetailNav";
import { enterStagger, fadeIn } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { Toast, useToast } from "@/components/Toast";
import { track } from "@/features/analytics/analytics";
import { completeSignUp, hasSession } from "@/features/auth/session";
import { backTo } from "@/features/onboarding/OnboardingHeader";
import { markOnboarded, rememberStep } from "@/features/onboarding/onboardingState";
import { useSettings } from "@/features/settings/SettingsProvider";

// Figma: 가운데가 진해지는 primary/300 세로 그라데이션을 10%로 덮는다 (1A = 10%)
const GLOW = `linear-gradient(180deg, ${tokens.palette["primary-300"]}00 5%, ${tokens.palette["primary-300"]}1A 41%, ${tokens.palette["primary-300"]}00 81%)`;

/** 0.5 온보딩 완료 */
export default function DoneScreen() {
  const { save, hourlyWage, connectServer } = useSettings();
  const toast = useToast();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    rememberStep("/done");
  }, []);

  const start = async () => {
    if (pending) return;
    track("button_click", { button_name: "start" });
    setPending(true);
    try {
      // 저장이 안 된 채 넘어가면 앱을 다시 켰을 때 고른 앱이 사라진다
      await save().catch((error: unknown) => {
        toast.show({ icon: "alert", text: "설정값을 저장하지 못했어요" });
        throw error;
      });
      // 서버는 프로필(시급)이 생겨야 가입을 마친 것으로 본다. 로그인 없이 들어온 Expo Go에서는 건너뛴다
      if (await hasSession()) {
        await completeSignUp(hourlyWage).catch((error: unknown) => {
          toast.show({ icon: "alert", text: "가입을 마치지 못했어요. 다시 시도해 주세요" });
          throw error;
        });
        // 가입을 마쳐야 서버가 앱 제한·미션 설정을 받는다. 실패해도 기기 설정으로 쓸 수 있고 다음 실행 때 다시 맞춘다
        connectServer().catch(() => {});
      }
      // 표시를 못 남기면 다음 실행 때 온보딩을 한 번 더 지날 뿐이라 실패해도 넘어간다
      await markOnboarded().catch(() => {});
      router.replace("/dashboard");
      track("onboarding_complete", {});
    } catch {
      track("app_error", { error_type: "onboarding_save_failed" });
      // 토스트로 알렸다
    } finally {
      setPending(false);
    }
  };

  return (
    <View style={styles.flex}>
      <Screen
        backgroundImage={GLOW}
        header={<DetailNav onBack={backTo("/hourly-wage")} />}
        footer={<ActionButton label="시작하기" disabled={pending} onPress={start} />}
      >
        <View style={styles.center}>
          <Animated.View entering={fadeIn()}>
            <CheckCircle checked size={56} />
          </Animated.View>
          <Animated.View entering={enterStagger(0, 150)} style={styles.text}>
            <Text variant="sub1_m_24" color="gray-700" align="center">
              준비가 끝났어요
            </Text>
            <Text variant="body2_r_16" color="gray-600" align="center">
              이제 흘려보낸 시간을 돈으로 보여드려요
            </Text>
          </Animated.View>
        </View>
      </Screen>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: "center", gap: tokens.spacing[12], paddingTop: 80 - tokens.spacing[24] },
  text: { gap: tokens.spacing[4] },
});
