import { router } from "expo-router";
import { WageForm } from "@/features/settings/WageForm";

/** 0.4.2~0.4.3 시간 가치(시급) 선택 */
export default function HourlyWageScreen() {
  return <WageForm step onDone={() => router.push("/done")} />;
}
