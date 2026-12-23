import { tokens } from "@team2/shared";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { ActionButton } from "@/components/ActionButton";
import { DetailNav } from "@/components/DetailNav";
import { enterStagger, fadeIn } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { Toast, useToast } from "@/components/Toast";
import { completeSignUp, hasSession } from "@/features/auth/session";
import { OnboardingHeading } from "@/features/onboarding/OnboardingHeading";
import { markOnboarded } from "@/features/onboarding/onboardingState";
import { useSettings } from "@/features/settings/SettingsProvider";

const coin = require("../../../assets/images/coin-dots.svg");

// Figma: gray/900 → primary/500 → gray/900 세로 그라데이션을 15%로 덮는다 (26 = 15%)
const GLOW = `linear-gradient(180deg, ${tokens.palette["gray-900"]}26 11%, ${tokens.palette["primary-500"]}26 41%, ${tokens.palette["gray-900"]}26 78%)`;

/** 0.6 온보딩 완료 */
export default function DoneScreen() {
  const { save, hourlyWage, connectServer } = useSettings();
  const toast = useToast();
  const [pending, setPending] = useState(false);

  const start = async () => {
    if (pending) return;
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
    } catch {
      // 토스트로 알렸다
    } finally {
      setPending(false);
    }
  };

  return (
    <View style={styles.flex}>
      <Screen
        background="common-black"
        backgroundImage={GLOW}
        header={<DetailNav />}
        footer={<ActionButton label="시작하기" type="white" disabled={pending} onPress={start} />}
      >
        <View style={styles.center}>
          <Animated.View entering={fadeIn()}>
            <Image source={coin} style={styles.coin} contentFit="contain" />
          </Animated.View>
          <Animated.View entering={enterStagger(0, 150)}>
            <OnboardingHeading
              title="준비가 끝났어요"
              description={"이제 흘려보낸 시간을\n돈으로 보여드려요."}
            />
          </Animated.View>
        </View>
      </Screen>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: tokens.spacing[32] },
  coin: { width: 172.5, height: 171 },
});
