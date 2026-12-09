import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { Pressable, StyleSheet, View } from "react-native";

type StepperProps = {
  value: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease?: boolean;
};

/** 미션 알림 주기 − 값 + (HandOff 앱 추가·상세) */
export function Stepper({ value, onDecrease, onIncrease, canDecrease = true }: StepperProps) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="줄이기"
        disabled={!canDecrease}
        hitSlop={12}
        onPress={onDecrease}
        style={!canDecrease && styles.dim}
      >
        <Icon name="minus" color="fg-neutral-secondary" />
      </Pressable>
      <Text variant="title2_b_24">{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="늘리기"
        hitSlop={12}
        onPress={onIncrease}
      >
        <Icon name="plus" color="fg-neutral-secondary" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: tokens.spacing[16],
  },
  dim: { opacity: 0.4 },
});
