import { tokens } from "@team2/shared";
import { router } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Screen } from "@/components/Screen";
import { restoreSession, type SessionState } from "@/features/auth/session";
import { Brand } from "@/features/onboarding/Brand";

// Figma는 흐린 보라 타원 두 개를 13%·8%로 겹친다. 흐림까지 합친 모양을 원형 그라데이션으로 옮겼다 (팔레트에 없는 시안 값)
const ATMOSPHERE = [
  "radial-gradient(ellipse 83% 53% at 50% 49%, #6543D312 0%, #452B980C 40%, #14094300 100%)",
  "radial-gradient(ellipse 72% 47% at 50% 65%, #9C71F60F 0%, #6D44E009 35%, #36197D00 100%)",
].join(", ");

const nextRoute = {
  signedIn: "/dashboard",
  // 로그인만 하고 온보딩을 끝내지 않았다. 가입은 온보딩 끝(0.6)에서 마친다
  needsProfile: "/permissions",
  signedOut: "/login",
  // 서버에 닿지 못해도 기기에 저장된 설정으로 쓸 수 있게 들여보낸다
  offline: "/dashboard",
} as const satisfies Record<SessionState, string>;

const MIN_SPLASH_MS = 1200;

/** 0.1.1 스플래시: 로고를 보여 주는 동안 자동 로그인을 확인하고 대시보드·온보딩·로그인 중 한 곳으로 */
export default function SplashScreen() {
  useEffect(() => {
    let cancelled = false;
    const wait = new Promise((resolve) => setTimeout(resolve, MIN_SPLASH_MS));
    const session = restoreSession().catch((): SessionState => "signedOut");
    Promise.all([session, wait]).then(([state]) => {
      if (!cancelled) router.replace(nextRoute[state]);
    });
    return () => {
      cancelled = true;
    };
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
