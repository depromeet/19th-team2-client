import { Linking } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { Dialog } from "@/components/Dialog";
import { type MissionInfo, type ScreenName, track } from "@/features/analytics/analytics";

type CameraDialogProps = {
  visible: boolean;
  onClose: () => void;
  /** 어느 화면의 어떤 미션에서 띄웠는지 (GA) */
  screen: ScreenName;
  mission: MissionInfo;
};

/**
 * 2.2.3.5 카메라 권한 안내. 바텀 시트 위에 뜨므로 시트의 children 안에 둔다
 * (iOS는 이미 떠 있는 모달과 나란히 다른 모달을 띄우지 못한다).
 */
export function CameraDialog({ visible, onClose, screen, mission }: CameraDialogProps) {
  const click = (button_name: "close" | "open_settings") =>
    track(
      "button_click",
      { modal_name: "camera_permission_required", button_name, ...mission },
      screen,
    );
  const close = () => {
    click("close");
    onClose();
  };
  return (
    <Dialog
      visible={visible}
      onDismiss={close}
      title="카메라 권한이 필요해요"
      description={"미션을 진행하려면 설정에서\n카메라 권한을 허용해 주세요."}
      actions={
        <>
          <ActionButton label="닫기" type="alpha" flex onPress={close} />
          <ActionButton
            label="설정으로 이동"
            flex
            onPress={() => {
              click("open_settings");
              onClose();
              Linking.openSettings();
            }}
          />
        </>
      }
    />
  );
}
