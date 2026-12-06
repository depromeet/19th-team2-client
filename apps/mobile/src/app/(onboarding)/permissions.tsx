import { Button } from "@team2/ui";
import { router } from "expo-router";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function PermissionsScreen() {
  return (
    <PlaceholderScreen title="권한 설정" specId="0.3">
      <Button label="다음" onPress={() => router.push("/select-apps")} />
    </PlaceholderScreen>
  );
}
