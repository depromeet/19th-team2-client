import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import type { ReactNode } from "react";
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";

/** 마이페이지의 설정 묶음 카드 (gray/700, 반경 24). 제목이 있으면 첫 줄에 둔다 */
export function MenuCard({
  title,
  children,
  style,
}: {
  title?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.card, style]}>
      {title ? (
        <View style={styles.title}>
          <Text variant="title5_b_16" color="gray-50">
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
  /** 오른쪽 회색 값 (예: 허용됨) */
  value?: string;
  /** 있으면 누를 수 있는 줄이 되고 꺾쇠가 붙는다 */
  onPress?: () => void;
  /** 회원 탈퇴처럼 한 단계 흐린 글자 */
  muted?: boolean;
  /** 꺾쇠 대신 오른쪽에 둘 것 (토글 등) */
  trailing?: ReactNode;
};

/** 설정 행 (높이 56, 왼쪽 20 · 오른쪽 16) */
export function MenuRow({ label, value, onPress, muted = false, trailing }: MenuRowProps) {
  const content = (
    <>
      <View style={styles.label}>
        <Text variant="body1_m_16" color={muted ? "gray-500" : "gray-300"}>
          {label}
        </Text>
      </View>
      {value ? (
        <Text variant="body2_r_16" color="gray-200">
          {value}
        </Text>
      ) : null}
      {trailing ?? (onPress ? <Icon name="chevron-right" color="gray-500" /> : null)}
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
    paddingVertical: tokens.spacing[8],
    borderRadius: tokens.radius[24],
    overflow: "hidden",
    backgroundColor: tokens.palette["gray-700"],
  },
  title: { height: 56, justifyContent: "center", paddingHorizontal: tokens.spacing[20] },
  row: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[4],
    paddingLeft: tokens.spacing[20],
    paddingRight: tokens.spacing[16],
  },
  pressed: { backgroundColor: tokens.palette["white-alpha-50"] },
  label: { flex: 1 },
});
