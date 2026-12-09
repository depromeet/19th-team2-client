import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

type TopBarProps = {
  title?: string;
  /** 뒤로가기 화살표를 보여준다 (Figma header state=detail) */
  back?: boolean;
  /** 제목을 가운데에 둔다 (마이 하위 화면) */
  centerTitle?: boolean;
  right?: ReactNode;
};

/** Figma header(top-nav): 높이 56 */
export function TopBar({ title, back = false, centerTitle = false, right }: TopBarProps) {
  return (
    <View style={[styles.bar, back ? styles.withBack : styles.textOnly]}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="뒤로"
          hitSlop={8}
          onPress={() => router.back()}
          style={styles.iconSlot}
        >
          <Icon name="arrow-left" color="fg-neutral-primary" />
        </Pressable>
      ) : null}
      <View style={[styles.title, centerTitle && styles.center]}>
        {title ? <Text variant="title3_b_20">{title}</Text> : null}
      </View>
      <View style={styles.iconSlot}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 56, flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
  withBack: { paddingLeft: tokens.spacing[2], paddingRight: tokens.spacing[6] },
  textOnly: { paddingLeft: tokens.spacing["side-margin"], paddingRight: tokens.spacing[8] },
  title: { flex: 1 },
  center: { alignItems: "center" },
  iconSlot: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
