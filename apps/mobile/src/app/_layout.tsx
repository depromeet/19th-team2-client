import { fontFamilyByWeight } from "@team2/ui";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { SettingsProvider } from "@/features/settings/SettingsProvider";

SplashScreen.preventAutoHideAsync();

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
      <Stack screenOptions={{ headerShown: false }} />
    </SettingsProvider>
  );
}
