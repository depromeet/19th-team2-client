import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { enterStagger } from "@/components/motion";

type DialogProps = {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  description: string;
  /** 버튼 영역 (ActionButton을 가로로 배치) */
  actions: ReactNode;
};

/** 화면 가운데 확인 모달 (Figma alert). 딤은 서서히, 카드는 살짝 올라오며 나타난다 */
export function Dialog({ visible, onDismiss, title, description, actions }: DialogProps) {
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onDismiss}>
      {visible ? (
        <Animated.View entering={FadeIn.duration(180)} style={styles.dim}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onDismiss}
            accessibilityLabel="닫기"
          />
          <Animated.View entering={enterStagger(0, 0)} style={styles.card}>
            <View style={styles.texts}>
              <Text variant="sub3_m_18" color="gray-50" align="center">
                {title}
              </Text>
              <Text variant="body2_r_16" color="gray-100" align="center">
                {description}
              </Text>
            </View>
            <View style={styles.actions}>{actions}</View>
          </Animated.View>
        </Animated.View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: tokens.spacing[12],
    backgroundColor: tokens.palette["black-alpha-600"],
  },
  card: { borderRadius: tokens.radius[24], backgroundColor: tokens.palette["gray-800"] },
  texts: {
    gap: tokens.spacing[4],
    paddingTop: tokens.spacing[32],
    paddingHorizontal: tokens.spacing[20],
    paddingBottom: tokens.spacing[8],
  },
  actions: { flexDirection: "row", gap: tokens.spacing[8], padding: tokens.spacing[20] },
});
