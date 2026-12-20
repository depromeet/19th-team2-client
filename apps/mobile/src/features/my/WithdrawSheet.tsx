import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { deleteAccount } from "@/features/auth/session";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 13 회원 탈퇴 확인 */
export function WithdrawSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { reset } = useSettings();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const close = () => {
    setFailed(false);
    onClose();
  };

  // 서버가 카카오 연결 끊기에 실패하면 계정을 지우지 않는다. 그때는 시트를 닫지 않고 다시 시도하게 둔다
  const confirm = async () => {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      await deleteAccount();
      // 안내 문구대로 사용 기록과 설정을 지운다. 계정은 이미 지워졌으니 기기 정리가 실패해도 로그인 화면으로 간다
      await reset().catch(() => {});
      close();
      router.replace("/login");
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={close}
      title="정말 탈퇴하시겠어요?"
      actions={
        <>
          <ActionButton label="닫기" type="alpha" flex onPress={close} />
          <ActionButton label="탈퇴하기" type="warning" flex disabled={pending} onPress={confirm} />
        </>
      }
    >
      <View style={styles.body}>
        <Text variant="body2_r_16" color="gray-200">
          {"탈퇴하면 사용 기록과 설정이 모두 삭제되며,\n복구할 수 없어요."}
        </Text>
        {failed ? (
          <View accessibilityLiveRegion="polite">
            <Text variant="caption2_r_12" color="red-500">
              탈퇴하지 못했어요. 잠시 뒤 다시 시도해 주세요.
            </Text>
          </View>
        ) : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: tokens.spacing[20], gap: tokens.spacing[8] },
});
