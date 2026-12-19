import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

type DropdownProps = {
  title: string;
  caption?: string;
  open: boolean;
  /** 없으면 펼칠 수 없는 한 줄 (예: 약관 시행일이 하나뿐일 때) */
  onToggle?: () => void;
  /** 펼쳤을 때 아래에 붙는 줄들 (gray/800) */
  children?: ReactNode;
};

/** Figma mypage_dropdown: 문의하기·약관 시행일·처리방침 언어 선택 */
export function Dropdown({ title, caption, open, onToggle, children }: DropdownProps) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={caption ? `${title}, ${caption}` : title}
        disabled={!onToggle}
        onPress={onToggle}
        style={styles.header}
      >
        <View style={styles.headerText}>
          <Text variant="body1_m_16" color="common-white">
            {title}
          </Text>
          {caption ? (
            <Text variant="caption2_r_12" color="gray-400">
              {caption}
            </Text>
          ) : null}
        </View>
        <View style={open && styles.flip}>
          <Icon name="chevron-down" color="gray-500" />
        </View>
      </Pressable>
      {open ? <Animated.View entering={FadeIn.duration(160)}>{children}</Animated.View> : null}
    </View>
  );
}

/** 펼친 드롭다운 안의 한 줄 */
export function DropdownItem({
  children,
  onPress,
  accessibilityLabel,
  selected,
}: {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  selected?: boolean;
}) {
  if (!onPress) return <View style={styles.item}>{children}</View>;
  return (
    <Pressable
      accessibilityRole={selected === undefined ? "button" : "radio"}
      accessibilityState={selected === undefined ? undefined : { selected }}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: tokens.radius[16], overflow: "hidden" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[16],
    backgroundColor: tokens.palette["gray-700"],
  },
  headerText: { flex: 1, gap: tokens.spacing[2] },
  flip: { transform: [{ rotate: "180deg" }] },
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacing[12],
    padding: tokens.spacing[16],
    backgroundColor: tokens.palette["gray-800"],
  },
  pressed: { backgroundColor: tokens.palette["gray-700"] },
});
