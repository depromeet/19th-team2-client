import { type PaletteToken, tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EASE_OUT } from "@/components/motion";

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** 머리글 제목. 본문 안에 제목이 따로 있는 시트는 비운다 */
  title?: string;
  titleColor?: PaletteToken;
  children?: ReactNode;
  /** 아래 버튼 영역 (Actions) */
  actions: ReactNode;
  /** 버튼을 위아래로 쌓는다 (미션 종료 시트) */
  stacked?: boolean;
  /** 시트 바로 위에 띄울 것 (피커 오류 토스트) */
  above?: ReactNode;
};

/** ver 1.0.3 시안의 바텀 시트 (Figma modal type=half). 화면 아래에서 띄운 카드로 올라온다 */
export function BottomSheet({
  visible,
  onClose,
  title,
  titleColor = "gray-700",
  children,
  actions,
  stacked = false,
  above,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      {visible ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          style={[
            styles.dim,
            { paddingBottom: Math.max(tokens.spacing[32], insets.bottom + tokens.spacing[8]) },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="닫기" />
          {above}
          <Animated.View entering={SlideInDown.duration(260).easing(EASE_OUT)} style={styles.modal}>
            <View style={styles.handle}>
              <View style={styles.handleBar} />
            </View>
            {title ? (
              <View style={styles.header}>
                <Text variant="sub2_m_20" color={titleColor}>
                  {title}
                </Text>
              </View>
            ) : null}
            {children}
            <View style={[styles.actions, stacked && styles.stacked]}>{actions}</View>
          </Animated.View>
        </Animated.View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: tokens.spacing[12],
    backgroundColor: tokens.palette["black-alpha-700"],
  },
  modal: {
    borderRadius: tokens.radius[24],
    overflow: "hidden",
    backgroundColor: tokens.palette["gray-50"],
  },
  handle: { alignItems: "center", padding: tokens.spacing[12] },
  handleBar: {
    width: 48,
    height: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["gray-200"],
  },
  header: { height: 44, justifyContent: "center", paddingHorizontal: tokens.spacing[20] },
  actions: { flexDirection: "row", gap: tokens.spacing[8], padding: tokens.spacing[20] },
  stacked: { flexDirection: "column" },
});
