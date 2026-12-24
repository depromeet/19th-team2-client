import { formatDuration, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { SlideInUp, SlideOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EASE_OUT } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { openMission, pickMission } from "@/features/mission/MissionShell";
import { missionMessage } from "@/features/screen-time/missionMessage";
import { useTodayUsage } from "@/features/screen-time/useTodayUsage";
import { useSettings } from "@/features/settings/SettingsProvider";

const SHOW_AFTER_MS = 6000;
const HIDE_AFTER_MS = 8000;

/**
 * 4. 사용 알림 (Figma push).
 * 목업에는 시스템 푸시가 없어, 탭 화면에 들어오고 잠시 뒤 위에서 한 번 내려온다.
 * 누르면 전체 미션 중 하나로 이어진다.
 */
export function MissionNotification() {
  const insets = useSafeAreaInsets();
  const { nickname, lastMission } = useSettings();
  const usage = useTodayUsage();
  const [visible, setVisible] = useState(false);
  const top = usage.used[0];

  useEffect(() => {
    const show = setTimeout(() => setVisible(true), SHOW_AFTER_MS);
    return () => clearTimeout(show);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const hide = setTimeout(() => setVisible(false), HIDE_AFTER_MS);
    return () => clearTimeout(hide);
  }, [visible]);

  if (!visible || !top) return null;

  const open = () => {
    setVisible(false);
    openMission(pickMission(lastMission), { app: top.app.id });
  };

  return (
    <Animated.View
      entering={SlideInUp.duration(260).easing(EASE_OUT)}
      exiting={SlideOutUp.duration(220)}
      style={[styles.wrap, { top: insets.top + tokens.spacing[8] }]}
    >
      <PressableScale accessibilityRole="button" onPress={open} style={styles.card}>
        <View style={styles.time}>
          <Icon name="clock-lg" size={20} color="white-alpha-700" />
          <Text variant="body1_m_16" color="white-alpha-700">
            {formatDuration(top.usage.minutes)}
          </Text>
        </View>
        <View style={styles.texts}>
          <Text variant="sub1_m_24" color="common-white">
            {formatWon(top.usage.cost, { signed: true })}
          </Text>
          <Text variant="body3_r_14" color="gray-400">
            {missionMessage(nickname)}
          </Text>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: tokens.spacing[10],
    zIndex: 10,
  },
  card: {
    gap: tokens.spacing[16],
    paddingVertical: tokens.spacing[20],
    paddingHorizontal: tokens.spacing[24],
    borderRadius: tokens.radius[24],
    backgroundColor: tokens.palette["common-black"],
  },
  time: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[4] },
  texts: { gap: tokens.spacing[2] },
});
