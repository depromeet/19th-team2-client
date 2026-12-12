import { costOf, formatDuration, formatWon, tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Platform, Text as RNText, StyleSheet, View } from "react-native";
import Animated, { SlideInUp, SlideOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EASE_OUT } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { openMission } from "@/features/mission/MissionShell";
import { type MissionType, missions, recommendedApps } from "@/features/mock/data";
import { defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";

const SHOW_AFTER_MS = 6000;
const HIDE_AFTER_MS = 8000;

const avatar = require("../../assets/images/notification-avatar.svg");

// 다이내믹 아일랜드는 시스템 UI라 디자인 시스템 토큰에 없는 색을 시안 값 그대로 쓴다
const ISLAND = {
  background: "#000000",
  continueButton: "#2C2C2D",
  pauseButton: "#1A1C2D",
  pauseLabel: "#37A3DE",
  shadow: "0px 8px 16px 0px rgba(0, 0, 0, 0.25)",
} as const;

/**
 * 3.2.2 미션 알림 (HandOff mission · 앱 사용중).
 * 실제 푸시·스크린타임 연동 전이라, 탭 화면에 들어오고 잠시 뒤 다이내믹 아일랜드처럼 한 번 펼쳐진다.
 * "잠깐 멈추기"는 켜 둔 미션 중 하나로 이어지고, "계속 사용하기"는 알림만 닫는다.
 */
export function MissionNotification() {
  const insets = useSafeAreaInsets();
  const { hourlyWage, enabledMissions, limits } = useSettings();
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

  // 정해 둔 알림 주기가 지나서 오는 알림이라, 그 시간과 그동안 사라진 금액을 보여 준다
  const elapsed = (limits[app.id] ?? defaultAppLimit).intervalMinutes;

  const pause = () => {
    setVisible(false);
    const types = (Object.keys(missions) as MissionType[]).filter((t) => enabledMissions[t]);
    const type = types[Math.floor(Math.random() * types.length)] ?? "rest";
    openMission(type);
  };

  return (
    <Animated.View
      entering={SlideInUp.duration(260).easing(EASE_OUT)}
      exiting={SlideOutUp.duration(220)}
      // iOS는 다이내믹 아일랜드 자리에서 펼쳐지고, 그 밖에서는 상태 표시줄 아래에 놓는다
      style={[
        styles.wrap,
        { top: Platform.OS === "ios" ? tokens.spacing[20] : insets.top + tokens.spacing[8] },
      ]}
    >
      <View style={styles.island}>
        <View style={styles.metadata}>
          <Image source={avatar} style={styles.avatar} contentFit="contain" />
          <View style={styles.flex}>
            <Text variant="body1_m_16" color="fg-inverse-primary">
              {`${formatWon(costOf(elapsed, hourlyWage))}이 사라졌어요`}
            </Text>
            <Text variant="body1_m_14" color="fg-neutral-disabled">
              {`${formatDuration(elapsed)} 경과`}
            </Text>
          </View>
        </View>
        <View style={styles.buttons}>
          <PressableScale
            accessibilityRole="button"
            onPress={() => setVisible(false)}
            scale={0.97}
            style={[styles.button, { backgroundColor: ISLAND.continueButton }]}
          >
            <Text variant="sub3_m_18" color="fg-inverse-primary" align="center">
              계속 사용하기
            </Text>
          </PressableScale>
          <PressableScale
            accessibilityRole="button"
            onPress={pause}
            scale={0.97}
            style={[styles.button, { backgroundColor: ISLAND.pauseButton }]}
          >
            <Text variant="sub3_m_18" align="center">
              <RNText style={{ color: ISLAND.pauseLabel }}>잠깐 멈추기</RNText>
            </Text>
          </PressableScale>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { position: "absolute", left: 0, right: 0, alignItems: "center", zIndex: 10 },
  island: {
    width: 335,
    // 시안: 바깥 위 11 + 안쪽 위 16
    paddingTop: 11 + tokens.spacing[16],
    paddingBottom: 18,
    paddingHorizontal: tokens.spacing[16],
    gap: tokens.spacing[16],
    borderRadius: 42,
    backgroundColor: ISLAND.background,
    boxShadow: ISLAND.shadow,
  },
  metadata: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[16],
  },
  avatar: { width: 45.36, height: 45.36 },
  buttons: { flexDirection: "row", gap: tokens.spacing[12] },
  button: {
    flex: 1,
    padding: tokens.spacing[16],
    borderRadius: tokens.radius.pill,
    alignItems: "center",
  },
});
