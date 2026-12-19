import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";

/** 14 회원 탈퇴 확인. 시안 본문은 자리표시 문장이라 임시 문구를 넣었다 */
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
          {"탈퇴하면 시급, 등록한 앱, 미션 기록이\n모두 지워지고 되돌릴 수 없어요."}
        </Text>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: tokens.spacing[20] },
});
