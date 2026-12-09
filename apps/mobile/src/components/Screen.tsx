import { type ColorToken, tokens } from "@team2/shared";
import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ScreenProps = {
  children: ReactNode;
  /** 화면 아래에 고정되는 영역 (주 버튼 등) */
  footer?: ReactNode;
  /** 상단 고정 영역 (상단바 등). 스크롤되지 않는다 */
  header?: ReactNode;
  /** transparent는 감싸는 View가 그라데이션 배경을 그릴 때 쓴다 */
  background?: Extract<ColorToken, `bg-${string}`> | "transparent";
  scroll?: boolean;
  /** 탭 화면은 하단 탭바가 아래 안전 영역을 처리한다 */
  inTabs?: boolean;
};

export function Screen({
  children,
  footer,
  header,
  background = "bg-neutral-secondary",
  scroll = false,
  inTabs = false,
}: ScreenProps) {
  const bg = {
    backgroundColor: background === "transparent" ? "transparent" : tokens.color[background],
  };
  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, styles.content]}>{children}</View>
  );

  return (
    <SafeAreaView style={[styles.flex, bg]} edges={inTabs ? ["top"] : ["top", "bottom"]}>
      {header}
      {body}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: tokens.spacing["side-margin"] },
  scrollContent: {
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingBottom: tokens.spacing["bottom-margin"],
  },
  footer: {
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingTop: tokens.spacing[12],
    paddingBottom: tokens.spacing[12],
    gap: tokens.spacing[8],
  },
});
