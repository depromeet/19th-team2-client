import { Linking } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { Dialog } from "@/components/Dialog";

type CameraDialogProps = { visible: boolean; onClose: () => void };

/**
 * 2.2.3.5 카메라 권한 안내. 바텀 시트 위에 뜨므로 시트의 children 안에 둔다
 * (iOS는 이미 떠 있는 모달과 나란히 다른 모달을 띄우지 못한다).
 */
export function CameraDialog({ visible, onClose }: CameraDialogProps) {
  return (
    <Dialog
      visible={visible}
      onDismiss={onClose}
      title="카메라 권한이 필요해요"
      description={"미션을 진행하려면 설정에서\n카메라 권한을 허용해 주세요."}
      actions={
        <>
          <ActionButton label="닫기" type="alpha" flex onPress={onClose} />
          <ActionButton
            label="설정으로 이동"
            flex
            onPress={() => {
              onClose();
              Linking.openSettings();
            }}
          />
        </>
      }
    />
  );
}
