import { router } from "expo-router";
import { useState } from "react";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { signOut } from "@/features/auth/session";

/** 3.5.1 로그아웃 확인 */
export function SignOutSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [pending, setPending] = useState(false);

  // 서버에 닿지 못해도 기기에서는 로그아웃한다
  const confirm = () => {
    if (pending) return;
    setPending(true);
    signOut()
      .catch(() => {})
      .finally(() => {
        setPending(false);
        onClose();
        router.replace("/login");
      });
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="정말 로그아웃하시겠어요?"
      actions={
        <>
          <ActionButton label="취소" type="alpha" flex onPress={onClose} />
          <ActionButton label="로그아웃" type="warning" flex disabled={pending} onPress={confirm} />
        </>
      }
    />
  );
}
