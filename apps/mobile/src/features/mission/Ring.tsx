import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { StyleSheet, View } from "react-native";

/**
 * 카운트다운·걸음 수를 보여 주는 큰 원.
 * Figma는 진행률만큼 호(arc)를 그리지만 SVG 의존성 없이 테두리 원으로 대신한다.
 */
export function Ring({ value, unit }: { value: string; unit: string }) {
  return (
    <View style={styles.ring}>
      <Text variant="display1_b_60">{value}</Text>
      <Text variant="body6_r_14" color="fg-neutral-tertiary">
        {unit}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    alignSelf: "center",
    width: 220,
    height: 220,
    borderRadius: tokens.radius.pill,
    borderWidth: 12,
    borderColor: tokens.palette["gray-700"],
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing[4],
  },
});
