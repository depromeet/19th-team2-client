import { router } from "expo-router";
import { WageForm } from "@/features/settings/WageForm";

/** 4.2.2 시급 변경 */
export default function MyWageScreen() {
  return <WageForm onDone={() => router.back()} />;
}
