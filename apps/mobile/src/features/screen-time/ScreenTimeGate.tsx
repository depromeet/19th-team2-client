import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { Dialog } from "@/components/Dialog";
import { getAuthorization, requestAuthorization } from "@/features/screen-time/screenTime";

/** iOS는 앱을 켠 직후 잠깐 "아직 묻지 않음"으로 읽혀, 조금 뒤에 확인한다 */
const CHECK_DELAY_MS = 800;

/** 사용 시간 접근 권한이 꺼져 있으면 허용할 때까지 홈·미션·마이를 막는다 */
export function ScreenTimeGate() {
  const [blocked, setBlocked] = useState(false);
  const check = useCallback(() => setBlocked(getAuthorization() !== "granted"), []);

  useEffect(() => {
    let timer = setTimeout(check, CHECK_DELAY_MS);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      clearTimeout(timer);
      timer = setTimeout(check, CHECK_DELAY_MS);
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [check]);

  return (
    <Dialog
      visible={blocked}
      // 허용하기 전에는 닫을 수 없다
      onDismiss={() => {}}
      title="사용 시간 접근 권한이 필요해요"
      description="앱 사용 시간을 확인하려면 스크린타임 권한을 허용해 주세요."
      actions={
        <ActionButton
          label="다음"
          flex
          onPress={() => {
            requestAuthorization()
              .then(check)
              .catch(() => {});
          }}
        />
      }
    />
  );
}
