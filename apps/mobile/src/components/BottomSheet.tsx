import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EASE_OUT } from "@/components/motion";

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  /** 제목 오른쪽 닫기(X) 버튼 (Figma modal type=half-secondary) */
  closeButton?: boolean;
  /** half-secondary는 한 단계 밝은 gray/700 바탕 */
  tone?: "half" | "half-secondary";
  /** 딤 농도. 미션 시작처럼 뒤 화면을 더 어둡게 덮을 때 strong */
  dim?: "default" | "strong";
  children: ReactNode;
  /** 아래 버튼 영역 (Actions) */
  actions: ReactNode;
};

/** 최종 MVP 시안의 바텀 시트 (Figma modal type=half). 화면 아래에서 12px 띄운 카드로 올라온다 */
export function BottomSheet({
  visible,
  onClose,
  title,
  closeButton = false,
  tone = "half",
  dim = "default",
  children,
  actions,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      {visible ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          style={[
            styles.dim,
            dim === "strong" && styles.dimStrong,
            { paddingBottom: Math.max(tokens.spacing[32], insets.bottom + tokens.spacing[8]) },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="닫기" />
          <Animated.View
            entering={SlideInDown.duration(260).easing(EASE_OUT)}
            style={[styles.modal, tone === "half-secondary" && styles.secondary]}
          >
            <View style={styles.handle}>
              <View style={styles.handleBar} />
            </View>
            <View style={[styles.header, closeButton && styles.headerWithClose]}>
              <Text variant="sub3_m_18" color="gray-100">
                {title}
              </Text>
              {closeButton ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="닫기"
                  onPress={onClose}
                  style={styles.close}
                >
                  <Icon name="x" color="gray-50" />
                </Pressable>
              ) : null}
            </View>
            {children}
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
    justifyContent: "flex-end",
    paddingHorizontal: tokens.spacing[12],
    backgroundColor: tokens.palette["black-alpha-700"],
  },
  dimStrong: { backgroundColor: tokens.palette["black-alpha-800"] },
  modal: {
    borderRadius: tokens.radius[24],
    overflow: "hidden",
    backgroundColor: tokens.palette["gray-800"],
    // Figma: 아래로 갈수록 primary-alpha/500이 30% 비친다
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["primary-alpha-500"]}00 50%, ${tokens.palette["primary-alpha-500"]}1A 100%)`,
  },
  secondary: { backgroundColor: tokens.palette["gray-700"] },
  handle: {
    alignItems: "center",
    paddingVertical: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[20],
  },
  handleBar: {
    width: 48,
    height: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["gray-600"],
  },
  header: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: tokens.spacing[20],
  },
  headerWithClose: { paddingRight: tokens.spacing[8] },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  actions: { flexDirection: "row", gap: tokens.spacing[8], padding: tokens.spacing[20] },
});
