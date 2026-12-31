import { fontFamilyByWeight } from "@team2/ui";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AnalyticsBridge } from "@/features/analytics/AnalyticsBridge";
import { receiptFont } from "@/features/receipt/font";
import { ScreenTimeBridge } from "@/features/screen-time/ScreenTimeBridge";
import { SettingsProvider } from "@/features/settings/SettingsProvider";

SplashScreen.preventAutoHideAsync();

const missionScreens = [
  "mission/singing",
  "mission/cat",
  "mission/pop",
  "mission/tree",
  "mission/v",
  "mission/rest",
] as const;

export default function RootLayout() {
  // config plugin으로 임베드하면 Expo Go에서 폰트가 빠지므로, UI 작업을 Expo Go로도 할 수 있게 런타임에 로드한다.
  const [loaded, error] = useFonts({
    [fontFamilyByWeight[400]]: require("../../assets/fonts/SpoqaHanSansNeo-Regular.otf"),
    [fontFamilyByWeight[500]]: require("../../assets/fonts/SpoqaHanSansNeo-Medium.otf"),
    [fontFamilyByWeight[700]]: require("../../assets/fonts/SpoqaHanSansNeo-Bold.otf"),
    [receiptFont.regular]: require("../../assets/fonts/GeistMono-Regular.ttf"),
    [receiptFont.medium]: require("../../assets/fonts/GeistMono-Medium.ttf"),
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SettingsProvider>
        {/* 밝은 화면뿐이라 시계·배터리를 검은색으로 둔다. 미션도 위에 흰 상단 바가 겹친다 */}
        <StatusBar style="dark" />
        <ScreenTimeBridge />
        <AnalyticsBridge />
        <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
          {/* 온보딩→탭은 밀어내기보다 장면 전환처럼 보이게. 온보딩 안쪽 전환은 (onboarding)/_layout.tsx에서 정한다 */}
          <Stack.Screen name="(onboarding)" options={{ animation: "fade" }} />
          <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
          {/* 홈의 영수증 카드가 그대로 펼쳐지는 것처럼 보이게 겹쳐 바꾼다 */}
          <Stack.Screen
            name="receipt"
            options={{ animation: "fade", animationDuration: 300, gestureEnabled: false }}
          />
          {/* 미션은 알림을 눌러 끼어드는 흐름이라 아래에서 올라온다. 닫기·그만하기로만 끝내야 결과가 기록되므로 쓸어 닫기는 막는다 */}
          {missionScreens.map((name) => (
            <Stack.Screen
              key={name}
              name={name}
              options={{ animation: "slide_from_bottom", gestureEnabled: false }}
            />
          ))}
          {/* 알림을 누르면 들어와서 바로 미션으로 바뀌는 자리. 빈 화면이 번쩍이지 않도록 투명하게 두어 아래 화면을 그대로 보여 준다 */}
          <Stack.Screen
            name="mission/start"
            options={{
              animation: "none",
              presentation: "transparentModal",
              contentStyle: { backgroundColor: "transparent" },
            }}
          />
        </Stack>
      </SettingsProvider>
    </GestureHandlerRootView>
  );
}
