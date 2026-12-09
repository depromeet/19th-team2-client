import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";

type DialogProps = {
  visible: boolean;
  onDismiss: () => void;
  icon?: ReactNode;
  title: string;
  description?: string;
  /** 버튼 영역 (Button을 세로 또는 가로로 배치) */
  actions: ReactNode;
};

/** 화면 뒤를 bg-dimmer로 덮는 확인 모달 (Figma Overlay). 딤은 서서히, 카드는 살짝 커지며 나타난다 */
export function Dialog({ visible, onDismiss, icon, title, description, actions }: DialogProps) {
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onDismiss}>
      {visible ? (
        <Animated.View entering={FadeIn.duration(180)} style={styles.dim}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onDismiss}
            accessibilityLabel="닫기"
          />
          <Animated.View
            entering={ZoomIn.springify().damping(16).stiffness(220)}
            style={styles.card}
          >
            {icon ? <View style={styles.icon}>{icon}</View> : null}
            <View style={styles.texts}>
              <Text variant="title4_b_18" align="center">
                {title}
              </Text>
              {description ? (
                <Text variant="caption2_r_12" color="fg-neutral-tertiary" align="center">
                  {description}
                </Text>
              ) : null}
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
    backgroundColor: tokens.color["bg-dimmer"],
    justifyContent: "center",
    paddingHorizontal: tokens.spacing[28],
  },
  card: {
    backgroundColor: tokens.color["bg-surface-primary"],
    borderRadius: tokens.radius[20],
    paddingTop: tokens.spacing[28],
    paddingHorizontal: tokens.spacing[20],
    paddingBottom: tokens.spacing[20],
    alignItems: "center",
    gap: tokens.spacing[16],
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-secondary"],
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { alignItems: "center", gap: tokens.spacing[8] },
  actions: { alignSelf: "stretch", gap: tokens.spacing[8] },
});
