import { tokens } from "@team2/shared";
import { router } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Brand } from "@/features/onboarding/Brand";

// Figma는 흐린 보라 타원 두 개를 13%·8%로 겹친다. 흐림까지 합친 모양을 원형 그라데이션으로 옮겼다 (팔레트에 없는 시안 값)
const ATMOSPHERE = [
  "radial-gradient(ellipse 83% 53% at 50% 49%, #6543D312 0%, #452B980C 40%, #14094300 100%)",
  "radial-gradient(ellipse 72% 47% at 50% 65%, #9C71F60F 0%, #6D44E009 35%, #36197D00 100%)",
].join(", ");

/** 0.1.1 스플래시: 로고를 잠깐 보여준 뒤 로그인으로 */
export default function SplashScreen() {
  useEffect(() => {
    const timer = setTimeout(() => router.replace("/login"), 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Screen
      background="common-black"
      backgroundImage={ATMOSPHERE}
      // 로그인 화면으로 바뀔 때 로고가 움직이지 않도록 로그인 버튼 영역만큼 비워 둔다
      footer={<View style={styles.loginSpace} />}
    >
      <Brand />
    </Screen>
  );
}

const styles = StyleSheet.create({
  // 안내 32 + 버튼 52 × 2 + 사이 12 × 2
  loginSpace: { height: 32 + 52 * 2 + tokens.spacing[12] * 2 },
});
