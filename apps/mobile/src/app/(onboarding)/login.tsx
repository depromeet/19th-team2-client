import { Button } from "@team2/ui";
import { router } from "expo-router";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function LoginScreen() {
  return (
    <PlaceholderScreen title="소셜 로그인" specId="0.1.2">
      <Button label="다음" onPress={() => router.push("/intro")} />
    </PlaceholderScreen>
  );
}
