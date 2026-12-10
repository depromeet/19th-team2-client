import { fontFamilyByWeight } from "@team2/ui";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { SettingsProvider } from "@/features/settings/SettingsProvider";

SplashScreen.preventAutoHideAsync();

const missionScreens = ["mission/rest", "mission/typing", "mission/walk"] as const;

export default function RootLayout() {
  // config plugin으로 임베드하면 Expo Go에서 폰트가 빠지므로, UI 작업을 Expo Go로도 할 수 있게 런타임에 로드한다.
  const [loaded, error] = useFonts({
    [fontFamilyByWeight[400]]: require("../../assets/fonts/SpoqaHanSansNeo-Regular.otf"),
    [fontFamilyByWeight[500]]: require("../../assets/fonts/SpoqaHanSansNeo-Medium.otf"),
    [fontFamilyByWeight[700]]: require("../../assets/fonts/SpoqaHanSansNeo-Bold.otf"),
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SettingsProvider>
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
        {/* 단계가 바뀌는 지점(인트로→로그인→소개, 온보딩→탭)은 밀어내기보다 장면 전환처럼 보이게 */}
        <Stack.Screen name="(onboarding)/splash" options={{ animation: "fade" }} />
        <Stack.Screen name="(onboarding)/login" options={{ animation: "fade" }} />
        <Stack.Screen name="(onboarding)/intro" options={{ animation: "fade" }} />
        <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
        {/* 미션은 알림을 눌러 끼어드는 흐름이라 아래에서 올라온다. 닫기·그만하기로만 끝내야 결과가 기록되므로 쓸어 닫기는 막는다 */}
        {missionScreens.map((name) => (
          <Stack.Screen
            key={name}
            name={name}
            options={{ animation: "slide_from_bottom", gestureEnabled: false }}
          />
        ))}
      </Stack>
    </SettingsProvider>
  );
}
