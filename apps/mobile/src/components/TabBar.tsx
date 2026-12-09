import { tokens } from "@team2/shared";
import { Icon, type IconName, Text } from "@team2/ui";
import type { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, View } from "react-native";

// expo-router가 bottom-tabs 타입을 다시 내보내지 않아 Tabs의 tabBar prop에서 꺼낸다.
type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

const tabs: Record<string, { label: string; icon: IconName; selectedIcon: IconName }> = {
  dashboard: { label: "홈", icon: "home", selectedIcon: "home-solid" },
  apps: { label: "앱", icon: "apps", selectedIcon: "apps-solid" },
  missions: { label: "미션", icon: "flag", selectedIcon: "flag-solid" },
  my: { label: "마이", icon: "my", selectedIcon: "my-solid" },
};

/** Figma GNB(type=shadow): 360x68, 항목 83x56 */
export function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + tokens.spacing[6] }]}>
      {state.routes.map((route, index) => {
        const tab = tabs[route.name];
        if (!tab) return null;
        const selected = state.index === index;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) navigateToTab(route.key);
            }}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
          >
            <Icon
              name={selected ? tab.selectedIcon : tab.icon}
              color={selected ? "fg-neutral-secondary" : "fg-neutral-tertiary"}
            />
            <Text
              variant="caption1_m_12"
              color={selected ? "fg-neutral-secondary" : "fg-neutral-tertiary"}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    justifyContent: "center",
    gap: tokens.spacing[4],
    paddingTop: tokens.spacing[6],
    paddingHorizontal: tokens.spacing[8],
    backgroundColor: tokens.color["bg-surface-primary"],
    boxShadow: tokens.shadow.strong,
  },
  item: {
    flex: 1,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing[4],
    borderRadius: tokens.radius[12],
  },
  pressed: { backgroundColor: tokens.color["bg-surface-default-pressed"] },
});
