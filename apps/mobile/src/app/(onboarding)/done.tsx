import { tokens } from "@team2/shared";
import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { ActionButton } from "@/components/ActionButton";
import { DetailNav } from "@/components/DetailNav";
import { enterStagger, fadeIn } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { Toast, useToast } from "@/components/Toast";
import { OnboardingHeading } from "@/features/onboarding/OnboardingHeading";
import { useSettings } from "@/features/settings/SettingsProvider";

const coin = require("../../../assets/images/coin-dots.svg");

// Figma: gray/900 → primary/500 → gray/900 세로 그라데이션을 15%로 덮는다 (26 = 15%)
const GLOW = `linear-gradient(180deg, ${tokens.palette["gray-900"]}26 11%, ${tokens.palette["primary-500"]}26 41%, ${tokens.palette["gray-900"]}26 78%)`;

/** 0.6 온보딩 완료 */
export default function DoneScreen() {
  const { save } = useSettings();
  const toast = useToast();

  // 저장이 안 된 채 넘어가면 앱을 다시 켰을 때 고른 앱이 사라진다
  const start = () =>
    save()
      .then(() => router.replace("/dashboard"))
      .catch(() => toast.show({ icon: "alert", text: "설정값을 저장하지 못했어요" }));

  return (
    <View style={styles.flex}>
      <Screen
        background="common-black"
        backgroundImage={GLOW}
        header={<DetailNav />}
        footer={<ActionButton label="시작하기" type="white" onPress={start} />}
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
