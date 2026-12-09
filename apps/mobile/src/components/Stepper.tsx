import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { Pressable, StyleSheet, View } from "react-native";

type StepperProps = {
  value: string;
  caption?: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease?: boolean;
};

/** 앱 상세의 미션 알림 주기 −/+ (Figma 48px 원형 버튼) */
export function Stepper({
  value,
  caption,
  onDecrease,
  onIncrease,
  canDecrease = true,
}: StepperProps) {
  return (
    <View style={styles.row}>
      <RoundButton icon="minus" label="줄이기" onPress={onDecrease} disabled={!canDecrease} />
      <View style={styles.value}>
        <Text variant="head3_b_32">{value}</Text>
        {caption ? (
          <Text variant="caption5_r_13" color="fg-neutral-tertiary">
            {caption}
          </Text>
        ) : null}
      </View>
      <RoundButton icon="plus" label="늘리기" onPress={onIncrease} />
    </View>
  );
}

function RoundButton({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: "minus" | "plus";
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.round, (pressed || disabled) && styles.dim]}
    >
      <Icon name={icon} color="fg-neutral-secondary" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  value: { alignItems: "center", gap: tokens.spacing[4] },
  round: {
    width: 48,
    height: 48,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-secondary"],
    alignItems: "center",
    justifyContent: "center",
  },
  dim: { opacity: 0.5 },
});
