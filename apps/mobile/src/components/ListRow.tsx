import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

/** 설정 목록의 한 줄: 라벨 · 값 · (누를 수 있으면) 오른쪽 화살표 */
export function Row({
  label,
  value,
  onPress,
  children,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  children?: ReactNode;
}) {
  const content = (
    <>
      <View style={styles.flex}>
        <Text variant="body1_m_14">{label}</Text>
      </View>
      {value ? (
        <Text variant="caption2_r_12" color="fg-neutral-tertiary">
          {value}
        </Text>
      ) : null}
      {children}
      {onPress ? <Icon name="chevron-right" size={20} color="fg-neutral-tertiary" /> : null}
    </>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
      {content}
    </Pressable>
  ) : (
    <View style={styles.row}>{content}</View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
});
