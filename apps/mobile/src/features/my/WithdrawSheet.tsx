import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";

/** 13 회원 탈퇴 확인 */
export function WithdrawSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="정말 탈퇴하시겠어요?"
      actions={
        <>
          <ActionButton label="닫기" type="alpha" flex onPress={onClose} />
          <ActionButton
            label="탈퇴하기"
            type="warning"
            flex
            onPress={() => {
              onClose();
              router.replace("/login");
            }}
          />
        </>
      }
    >
      <View style={styles.body}>
        <Text variant="body2_r_16" color="gray-200">
          {"탈퇴하면 사용 기록과 설정이 모두 삭제되며,\n복구할 수 없어요."}
        </Text>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: tokens.spacing[20] },
});
