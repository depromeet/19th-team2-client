import { useLocalSearchParams } from "expo-router";
import { AppLimitForm } from "@/features/app-limit/AppLimitForm";

/** 2.3 제한 앱 상세 설정 */
export default function AppLimitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AppLimitForm appId={id} />;
}
