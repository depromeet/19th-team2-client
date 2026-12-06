import { Button } from "@team2/ui";
import { router } from "expo-router";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function SelectAppsScreen() {
  return (
    <PlaceholderScreen title="제한 앱 선택" specId="0.4.1">
      <Button label="다음" onPress={() => router.push("/hourly-wage")} />
    </PlaceholderScreen>
  );
}
