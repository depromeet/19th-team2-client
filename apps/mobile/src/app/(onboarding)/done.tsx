import { Button } from "@team2/ui";
import { router } from "expo-router";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function DoneScreen() {
  return (
    <PlaceholderScreen title="온보딩 완료" specId="0.4.4">
      <Button label="다음" onPress={() => router.replace("/dashboard")} />
    </PlaceholderScreen>
  );
}
