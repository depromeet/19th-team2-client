import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

type DetailNavProps = {
  title?: string;
  /** 오른쪽 아이콘·글자 버튼 */
  right?: ReactNode;
  onBack?: () => void;
};

/** ver 1.0.3 시안의 top-nav (state=detail): 뒤로가기 + 제목, 높이 52 */
export function DetailNav({ title, right, onBack = () => router.back() }: DetailNavProps) {
  return (
    <View style={styles.nav}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="뒤로 가기"
        onPress={onBack}
        style={styles.icon}
      >
        <Icon name="back" color="gray-700" />
      </Pressable>
      <View style={styles.title}>
        {title ? (
          <Text variant="sub3_m_18" color="gray-700" numberOfLines={1}>
            {title}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** top-nav 오른쪽 아이콘 버튼 (48x48) */
export function NavIconButton({
  children,
  onPress,
  accessibilityLabel,
}: {
  children: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={styles.icon}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  nav: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: tokens.spacing[2],
    paddingRight: tokens.spacing[6],
  },
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  title: { flex: 1 },
});
