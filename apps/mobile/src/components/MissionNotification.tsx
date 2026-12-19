import { costOf, formatDuration, formatNumber, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { SlideInUp, SlideOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EASE_OUT } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { openMission, pickMission } from "@/features/mission/MissionShell";
import { allApps } from "@/features/mock/data";
import { missionMessage } from "@/features/screen-time/missionMessage";
import { defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";

const SHOW_AFTER_MS = 6000;
const HIDE_AFTER_MS = 8000;

/**
 * 4. 사용 알림 (Figma push).
 * 목업에는 시스템 푸시가 없어, 탭 화면에 들어오고 잠시 뒤 위에서 한 번 내려온다.
 * 누르면 켜 둔 미션 중 하나로 이어지고, 켜 둔 미션이 없으면 알림만 닫는다.
 */
export function MissionNotification() {
  const insets = useSafeAreaInsets();
  const { nickname, hourlyWage, enabledMissions, limits } = useSettings();
  const [visible, setVisible] = useState(false);
  const app = allApps[0];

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

  // 정해 둔 알림 주기가 지나서 오는 알림이라, 그 시간과 그동안 낭비한 금액을 보여 준다
  const elapsed = (limits[app.id] ?? defaultAppLimit).intervalMinutes;
  const hasMission = Object.values(enabledMissions).some(Boolean);

  const open = () => {
    setVisible(false);
    const mission = pickMission(enabledMissions);
    if (mission) openMission(mission, { app: app.id });
  };

  return (
    <Animated.View
      entering={SlideInUp.duration(260).easing(EASE_OUT)}
      exiting={SlideOutUp.duration(220)}
      style={[styles.wrap, { top: insets.top + tokens.spacing[8] }]}
    >
      <PressableScale accessibilityRole="button" onPress={open} style={styles.card}>
        <View style={styles.time}>
          <Icon name="clock-lg" size={20} color="white-alpha-600" />
          <Text variant="body1_m_16" color="white-alpha-600">
            {formatDuration(elapsed)}
          </Text>
        </View>
        <View style={styles.texts}>
          <Text variant="title1_b_28" color="gray-100">
            {`-${formatNumber(costOf(elapsed, hourlyWage))}₩`}
          </Text>
          <Text variant="body2_r_16" color="gray-300">
            {missionMessage(nickname, hasMission)}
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
    borderWidth: 1,
    borderColor: tokens.palette["black-alpha-400"],
    backgroundColor: tokens.palette["gray-1000"],
    // Figma: 아래에서 위로 옅어지는 red/500 그라데이션을 20%로 덮는다 (33 = 20%)
    experimental_backgroundImage: `linear-gradient(0deg, ${tokens.palette["red-500"]}33 0%, ${tokens.palette["red-500"]}00 58%)`,
  },
  time: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[4] },
  texts: { gap: tokens.spacing[2] },
});
