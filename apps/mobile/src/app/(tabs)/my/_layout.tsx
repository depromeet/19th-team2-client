import { tokens } from "@team2/shared";
import { Stack } from "expo-router";

/** 마이 탭 안의 화면들. 탭 안에 두어야 시안처럼 하위 화면에서도 탭바가 보인다 */
export default function MyLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: tokens.palette["gray-1000"] },
      }}
    />
  );
}
