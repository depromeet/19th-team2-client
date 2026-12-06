import { Button } from "@team2/ui";
import { router } from "expo-router";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function IntroScreen() {
  return (
    <PlaceholderScreen title="서비스 소개" specId="0.2">
      <Button label="다음" onPress={() => router.push("/permissions")} />
    </PlaceholderScreen>
  );
}
