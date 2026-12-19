import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { AppLimitForm } from "@/features/app-limit/AppLimitForm";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 2.3 제한 앱 상세 설정. 이미 삭제한 앱이면 홈으로 돌려보낸다 */
export default function AppLimitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { limits, loaded } = useSettings();
  const managed = Boolean(limits[id]);

  useEffect(() => {
    if (loaded && !managed) {
      router.dismissTo({ pathname: "/dashboard", params: { notice: "unmanaged" } });
    }
  }, [loaded, managed]);

  // 저장된 설정을 읽기 전에 폼을 만들면 기본값으로 시작해 버린다
  return managed ? <AppLimitForm appId={id} /> : null;
}
