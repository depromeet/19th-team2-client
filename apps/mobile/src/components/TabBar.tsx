import { tokens } from "@team2/shared";
import { Icon, type IconName } from "@team2/ui";
import { BlurView } from "expo-blur";
import { type Tabs, usePathname } from "expo-router";
import type { ComponentProps } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

// expo-router가 bottom-tabs 타입을 다시 내보내지 않아 Tabs의 tabBar prop에서 꺼낸다.
type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

const tabs: Record<string, { label: string; icon: IconName; selectedIcon: IconName }> = {
  dashboard: { label: "홈", icon: "home", selectedIcon: "home-solid" },
  missions: { label: "미션", icon: "flag", selectedIcon: "flag-solid" },
  my: { label: "마이", icon: "my", selectedIcon: "my-solid" },
};

/** 탭 화면 콘텐츠가 떠 있는 탭바에 가리지 않도록 아래에 남길 높이 (Figma gnb/Default 84) */
export const TAB_BAR_HEIGHT = 84;

const ITEM_HEIGHT = 44;
// 탭 높이 + 안쪽 여백 + 테두리
const BAR_HEIGHT = ITEM_HEIGHT + tokens.spacing[4] * 2 + tokens.stroke["1_2"] * 2;
// 홈 인디케이터가 있으면 바가 그만큼 더 올라간다
const barBottom = (bottomInset: number) =>
  Math.max(tokens.spacing[32], bottomInset + tokens.spacing[8]);

/** 탭바가 실제로 차지하는 높이. 토스트처럼 탭바 바로 위에 띄울 때 쓴다 */
export const tabBarOffset = (bottomInset: number) => BAR_HEIGHT + barBottom(bottomInset);

// 탭 안의 하위 화면 중 시안에 탭바가 없는 것: 아래 고정 버튼이 있거나 긴 문서
const HIDDEN_ON = new Set(["/my/wage", "/my/nickname", "/my/terms", "/my/privacy"]);

/** Figma gnb/Default (type=shadow): 화면 아래에 떠 있는 280x52 알약, 아이콘만 */
export function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const pathname = usePathname();
  if (HIDDEN_ON.has(pathname)) return null;
  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { paddingBottom: barBottom(insets.bottom) }]}
    >
      <View style={styles.bar}>
        {/* Figma background blur 60. Android는 흐릴 화면을 BlurTargetView로 감싸야 해서 반투명 바탕만 쓴다 */}
        {Platform.OS === "ios" ? (
          <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
        ) : null}
        <View style={styles.fill} />
        {state.routes.map((route, index) => {
          const tab = tabs[route.name];
          if (!tab) return null;
          const selected = state.index === index;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
              onPress={() => {
                if (!selected) navigateToTab(route.key);
              }}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <Icon
                name={selected ? tab.selectedIcon : tab.icon}
                color={selected ? "white-alpha-900" : "white-alpha-600"}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    paddingHorizontal: tokens.spacing[40],
  },
  bar: {
    width: 280,
    flexDirection: "row",
    padding: tokens.spacing[4],
    borderRadius: tokens.radius.pill,
    overflow: "hidden",
    // Figma는 white-alpha/100→50→100 세로 그라데이션 선. RN은 그라데이션 테두리가 없어 가운데 색으로 그린다
    borderWidth: tokens.stroke["1_2"],
    borderColor: tokens.palette["white-alpha-50"],
  },
  // Figma: black-alpha/800 위에 white-alpha/100을 한 겹 더 깐다
  fill: {
    position: "absolute",
    inset: 0,
    backgroundColor: tokens.palette["black-alpha-800"],
    experimental_backgroundImage: `linear-gradient(${tokens.palette["white-alpha-100"]}, ${tokens.palette["white-alpha-100"]})`,
  },
  item: {
    flex: 1,
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.pill,
  },
  pressed: { backgroundColor: tokens.palette["white-alpha-100"] },
});
