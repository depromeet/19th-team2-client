import { Button } from "@team2/ui";
import { router } from "expo-router";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function HourlyWageScreen() {
  return (
    <PlaceholderScreen title="시간 가치 설정" specId="0.4.2">
      <Button label="다음" onPress={() => router.push("/done")} />
    </PlaceholderScreen>
  );
}
