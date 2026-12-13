import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      {/* 단계가 바뀌는 지점(스플래시→로그인→소개)은 밀어내기보다 장면 전환처럼 보이게 */}
      <Stack.Screen name="splash" options={{ animation: "fade" }} />
      <Stack.Screen name="login" options={{ animation: "fade" }} />
      <Stack.Screen name="intro" options={{ animation: "fade" }} />
    </Stack>
  );
}
