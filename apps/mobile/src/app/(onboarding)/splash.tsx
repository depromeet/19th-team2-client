import { tokens } from "@team2/shared";
import { router } from "expo-router";
import { useEffect } from "react";
import { Screen } from "@/components/Screen";
import { type RestoredSession, restoreSession } from "@/features/auth/session";
import { Brand } from "@/features/onboarding/Brand";
import { isOnboarded, lastStep, type OnboardingStep } from "@/features/onboarding/onboardingState";
import { getAuthorization, screenTimeMode } from "@/features/screen-time/screenTime";
import { useSettings } from "@/features/settings/SettingsProvider";

// Figma는 화면 아래쪽에 흐린 보라 타원 세 개를 겹친다. 흐림까지 합친 크기로 옮겼다 (21 = 13%, 14 = 8%)
const GLOW = tokens.palette["primary-300"];
const ATMOSPHERE = [
  `radial-gradient(ellipse 100% 34% at 50% 69%, ${GLOW}21 0%, ${GLOW}00 100%)`,
  `radial-gradient(ellipse 72% 36% at 50% 77%, ${GLOW}14 0%, ${GLOW}00 100%)`,
  `radial-gradient(ellipse 85% 24% at 50% 85%, ${GLOW}14 0%, ${GLOW}00 100%)`,
].join(", ");

const MIN_SPLASH_MS = 1200;
// 패킷이 버려지는 망에서는 OS 시간 제한(수십 초)까지 로고에 머문다. 이보다 오래 걸리면 서버에 닿지 못한 것으로 본다
const RESTORE_TIMEOUT_MS = 5000;

const delay = <T,>(ms: number, value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

/**
 * 자동 로그인 결과와 이 기기의 온보딩 여부로 갈 곳을 정한다.
 * 서버 프로필이 있어도 기기에서 온보딩(앱 선택·권한)을 끝내지 않았으면 온보딩부터 지난다.
 * iOS는 앱을 지웠다 깔면 키체인 토큰만 남아서 이 경우가 생긴다. 가입은 온보딩 끝(0.6)에서 마친다.
 */
const routeFor = (state: RestoredSession["state"], onboarded: boolean, step: OnboardingStep) => {
  if (state === "signedOut") return "/login";
  // 필수 권한이 꺼졌으면 권한 안내부터 다시 한다. 고른 앱과 시급은 남아 있다
  const allowed = screenTimeMode === "mock" || getAuthorization() === "granted";
  const resume = allowed ? step : "/permissions";
  if (state === "needsProfile") return resume;
  // signedIn, 그리고 서버에 닿지 못한 offline은 기기에 저장된 설정으로 쓸 수 있을 때만 들여보낸다
  return onboarded ? "/dashboard" : resume;
};

/** 0.1.1 스플래시: 로고를 보여 주는 동안 자동 로그인을 확인하고 대시보드·온보딩·로그인 중 한 곳으로 */
export default function SplashScreen() {
  const { loaded, setHourlyWage, connectServer } = useSettings();

  useEffect(() => {
    // 기기 설정을 다 읽기 전에 서버 시급을 넣으면 읽어 온 옛 값이 덮어쓴다
    if (!loaded) return;
    let cancelled = false;
    const session = Promise.race([
      restoreSession().catch((): RestoredSession => ({ state: "signedOut" })),
      delay<RestoredSession>(RESTORE_TIMEOUT_MS, { state: "offline" }),
    ]);
    Promise.all([session, isOnboarded(), lastStep(), delay(MIN_SPLASH_MS, null)]).then(
      ([{ state, hourlyRateKrw }, onboarded, step]) => {
        if (cancelled) return;
        // 다시 온보딩하는 가입자는 서버에 저장된 시급으로 시작한다
        if (!onboarded && step === "/permissions" && hourlyRateKrw !== undefined)
          setHourlyWage(hourlyRateKrw);
        // 가입을 마친 사용자는 서버 설정을 받아 온다. 서버에 닿지 못했으면(offline) 다음 실행 때 다시 맞춘다
        if (state === "signedIn" && onboarded) connectServer().catch(() => {});
        router.replace(routeFor(state, onboarded, step));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [loaded, setHourlyWage, connectServer]);

  return (
    <Screen backgroundImage={ATMOSPHERE}>
      <Brand />
    </Screen>
  );
}
