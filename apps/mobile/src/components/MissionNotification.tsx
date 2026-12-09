import { costOf, formatWon, tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { SlideInUp, SlideOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppIcon } from "@/components/AppIcon";
import { EASE_OUT } from "@/components/motion";
import { type MissionType, missions, recommendedApps } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";

const SHOW_AFTER_MS = 6000;
const HIDE_AFTER_MS = 8000;

/**
 * 3.2.2 미션 푸시 알림을 흉내 내는 배너.
 * 실제 푸시·스크린타임 연동 전이라, 탭 화면에 들어오고 잠시 뒤 한 번 내려와서 누르면 랜덤 미션으로 이어진다.
 */
export function MissionNotification() {
  const insets = useSafeAreaInsets();
  const { hourlyWage, enabledMissions } = useSettings();
  const [visible, setVisible] = useState(false);
  const app = recommendedApps[0];

  useEffect(() => {
    const show = setTimeout(() => setVisible(true), SHOW_AFTER_MS);
    return () => clearTimeout(show);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const hide = setTimeout(() => setVisible(false), HIDE_AFTER_MS);
    return () => clearTimeout(hide);
  }, [visible]);

  if (!visible || !app) return null;

  const open = () => {
    setVisible(false);
    const types = (Object.keys(missions) as MissionType[]).filter((t) => enabledMissions[t]);
    const type = types[Math.floor(Math.random() * types.length)] ?? "quiz";
    router.push({ pathname: "/mission/guide", params: { type } });
  };

  return (
    <Animated.View
      entering={SlideInUp.duration(260).easing(EASE_OUT)}
      exiting={SlideOutUp.duration(220)}
      style={[styles.wrap, { top: insets.top + tokens.spacing[8] }]}
    >
      <Pressable accessibilityRole="button" onPress={open} style={styles.banner}>
        <AppIcon app={app} size={36} />
        <View style={styles.flex}>
          <Text variant="caption1_m_12">
            {`${app.name}으로 ${formatWon(costOf(app.todayMinutes, hourlyWage), { signed: true })}째`}
          </Text>
          <Text variant="caption2_r_12" color="fg-neutral-secondary">
            30초 미션으로 잠깐 멈춰볼까요?
          </Text>
        </View>
        <Text variant="caption2_r_12" color="fg-neutral-tertiary">
          지금
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { position: "absolute", left: tokens.spacing[8], right: tokens.spacing[8], zIndex: 10 },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[12],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.color["bg-surface-primary"],
    boxShadow: tokens.shadow.strong,
  },
});
