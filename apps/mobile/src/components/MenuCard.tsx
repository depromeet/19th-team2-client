import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

/** 마이페이지의 설정 묶음 카드 (흰색, 반경 20). 제목이 있으면 첫 줄에 둔다 */
export function MenuCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      {title ? (
        <View style={styles.title}>
          <Text variant="body1_m_14" color="gray-400">
            {title}
          </Text>
        </View>
      ) : null}
      {children}
    </View>
  );
}

type MenuRowProps = {
  label: string;
  /** 오른쪽 회색 값 (예: 카카오) */
  value?: string;
  /** 있으면 누를 수 있는 줄이 되고 꺾쇠가 붙는다 */
  onPress?: () => void;
  /** 꺾쇠 대신 오른쪽에 둘 것 (토글 등) */
  trailing?: ReactNode;
};

/** 설정 행 (높이 52) */
export function MenuRow({ label, value, onPress, trailing }: MenuRowProps) {
  const content = (
    <>
      <View style={styles.label}>
        <Text variant="body2_r_16" color="gray-700">
          {label}
        </Text>
      </View>
      {value ? (
        <Text variant="caption2_r_12" color="gray-500">
          {value}
        </Text>
      ) : null}
      {trailing ?? (onPress ? <Icon name="chevron-right" size={16} color="gray-400" /> : null)}
    </>
  );
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: tokens.spacing[8],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["common-white"],
  },
  title: { height: 40, justifyContent: "center", paddingHorizontal: tokens.spacing[12] },
  row: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[4],
    paddingHorizontal: tokens.spacing[12],
    borderRadius: tokens.radius[12],
  },
  pressed: { backgroundColor: tokens.palette["gray-50"] },
  label: { flex: 1 },
});
