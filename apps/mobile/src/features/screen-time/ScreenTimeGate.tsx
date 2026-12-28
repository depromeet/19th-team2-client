import { ActionButton } from "@/components/ActionButton";
import { Dialog } from "@/components/Dialog";
import { track } from "@/features/analytics/analytics";
import { postponeAccess, requestAccess, useScreenTimeAccess } from "@/features/screen-time/access";

/** 사용 시간 접근 권한이 꺼져 있으면 알려 준다. 허용하지 않아도 미션·마이는 쓸 수 있게 닫을 수 있다 */
export function ScreenTimeGate() {
  const { allowed, postponed } = useScreenTimeAccess();
  return (
    <Dialog
      visible={allowed === false && !postponed}
      onDismiss={postponeAccess}
      title="사용 시간 접근 권한이 필요해요"
      description="앱 사용 시간을 확인하려면 스크린타임 권한을 허용해 주세요."
      actions={
        <>
          <ActionButton
            label="나중에"
            type="alpha"
            flex
            onPress={() => {
              track("button_click", { modal_name: "screen_time_required", button_name: "later" });
              postponeAccess();
            }}
          />
          <ActionButton
            label="허용하기"
            flex
            onPress={() => {
              track("button_click", { modal_name: "screen_time_required", button_name: "allow" });
              requestAccess().catch(() => {});
            }}
          />
        </>
      }
    />
  );
}
