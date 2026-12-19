import { type PaletteToken, tokens } from "@team2/shared";
import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View, type ViewStyle } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

type ScreenProps = {
  children: ReactNode;
  /** 화면 아래에 고정되는 영역 (주 버튼 등) */
  footer?: ReactNode;
  /** 상단 고정 영역 (상단바 등). 스크롤되지 않는다 */
  header?: ReactNode;
  background?: PaletteToken;
  /** 배경색 위에 덮는 그라데이션 */
  backgroundImage?: ViewStyle["experimental_backgroundImage"];
  scroll?: boolean;
};

/** 온보딩 화면 틀: 위 상단바, 가운데 본문(위아래 24), 아래 고정 버튼 (Figma cta-btn 12/20/32) */
export function Screen({
  children,
  footer,
  header,
  background = "gray-1000",
  backgroundImage,
  scroll = false,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, styles.content]}>{children}</View>
  );

  return (
    <SafeAreaView
      style={[
        styles.flex,
        {
          backgroundColor: tokens.palette[background],
          experimental_backgroundImage: backgroundImage,
        },
      ]}
      edges={["top"]}
    >
      {header}
      {body}
      {footer ? (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(tokens.spacing[32], insets.bottom + tokens.spacing[8]) },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingVertical: tokens.spacing[24],
  },
  footer: {
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingTop: tokens.spacing[12],
    gap: tokens.spacing[12],
  },
});
