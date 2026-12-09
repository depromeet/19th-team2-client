import { tokens } from "@team2/shared";
import { Pressable, StyleSheet, View } from "react-native";
import { Icon } from "../Icon/Icon";
import { Text } from "../Text/Text";
import type { SelectCardProps } from "./types";

export function SelectCard({ title, description, icon, selected, onPress }: SelectCardProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.content}>
        {icon}
        <View style={styles.texts}>
          <Text variant="body1_m_14" numberOfLines={1}>
            {title}
          </Text>
          {description ? (
            <Text variant="caption2_r_12" color="fg-neutral-tertiary" numberOfLines={1}>
              {description}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={[styles.check, selected ? styles.checkSelected : styles.checkIdle]}>
        <Icon name={selected ? "check-inverse" : "check-muted"} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacing[8],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  content: { flex: 1, flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
  texts: { flex: 1, gap: tokens.spacing[2] },
  check: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  checkIdle: { backgroundColor: tokens.palette["black-alpha-300"] },
  checkSelected: { backgroundColor: tokens.color["fg-neutral-primary"] },
});
