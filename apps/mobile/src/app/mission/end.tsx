import { formatDuration, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, Modal, StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { enterStagger } from "@/components/motion";
import { useIsPreview, useMissionApp } from "@/features/mission/MissionShell";
import { snoozeToday } from "@/features/screen-time/screenTime";
import { defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";

/** 2.4 미션 종료 (HandOff UI > 최종 MVP > 2.미션 > 2.4). "그만 사용하기"는 멈추기, "계속 사용하기"는 계속 사용으로 기록한다 */
export default function MissionEndScreen() {
  const preview = useIsPreview();
  const insets = useSafeAreaInsets();
  const { apps, limits, hourlyWage, recordMission } = useSettings();
  const [asking, setAsking] = useState(false);
  // 알림을 보낸 앱. 미션 탭에서 미리 해 보거나 목업 알림으로 들어오면 없을 수 있다
  const appId = useMissionApp();
  const app = appId ? apps[appId] : undefined;
  const limit = (appId && limits[appId]) || defaultAppLimit;
  const interval = limit.intervalMinutes;
  // iOS는 앱 이름을 읽을 수 없다
  const appName = app?.name || "이 앱";

  const leave = (stopped: boolean) => {
    if (!preview) recordMission(stopped);
    router.back();
  };

  // Android 뒤로가기는 "계속 사용하기"와 같다
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      setAsking(true);
      return true;
    });
    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <View style={styles.topNav} />
      <View style={styles.card}>
        <Animated.View entering={enterStagger(0)}>
          <Icon name="clock-lg" />
        </Animated.View>
        <Animated.View entering={enterStagger(1)} style={styles.title}>
          <Text variant="sub1_m_24" color="gray-100" align="center">
            {`이제 ${appName}을 그만 볼까요?`}
          </Text>
          <Text variant="body2_r_16" color="gray-500" align="center">
            {`벌써 ${formatDuration(interval)}이 지났어요`}
          </Text>
        </Animated.View>
      </View>
      <View
        style={[
          styles.actions,
          { paddingBottom: Math.max(tokens.spacing[32], insets.bottom + tokens.spacing[8]) },
        ]}
      >
        <ActionButton label="계속 사용하기" type="alpha" flex onPress={() => setAsking(true)} />
        <ActionButton label="그만 사용하기" flex onPress={() => leave(true)} />
      </View>

      {/* 낭비하기 선택 시: 다시 알림을 받을지 묻는다 */}
      <Modal
        visible={asking}
        transparent
        animationType="none"
        onRequestClose={() => setAsking(false)}
      >
        {asking ? (
          <Animated.View entering={FadeIn.duration(180)} style={styles.dim}>
            <Animated.View entering={enterStagger(0, 0)} style={styles.dialog}>
              <View style={styles.dialogText}>
                <Text variant="sub3_m_18" color="gray-50" align="center">
                  {`${formatDuration(interval)} 더 사용하면\n알림을 다시 보내드릴까요?`}
                </Text>
              </View>
              <View style={styles.dialogActions}>
                {/* 다시 받기는 따로 할 일이 없다. 알림은 원래 주기마다 다시 온다 (4.1.2) */}
                <ActionButton
                  label="오늘은 받지 않기"
                  type="alpha"
                  flex
                  onPress={() => {
                    if (appId && !preview) snoozeToday(appId, limit, hourlyWage);
                    leave(false);
                  }}
                />
                <ActionButton label="다시 받기" flex onPress={() => leave(false)} />
              </View>
            </Animated.View>
          </Animated.View>
        ) : null}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  topNav: { height: 52 },
  card: {
    flex: 1,
    alignItems: "center",
    gap: tokens.spacing[16],
    paddingTop: tokens.spacing[48],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  title: { alignSelf: "stretch", gap: tokens.spacing[8] },
  actions: {
    flexDirection: "row",
    gap: tokens.spacing[12],
    paddingTop: tokens.spacing[12],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  dim: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: tokens.spacing[12],
    backgroundColor: tokens.palette["black-alpha-700"],
  },
  dialog: {
    borderRadius: tokens.radius[24],
    backgroundColor: tokens.palette["gray-800"],
  },
  dialogText: {
    paddingTop: tokens.spacing[32],
    paddingHorizontal: tokens.spacing[20],
    paddingBottom: tokens.spacing[8],
  },
  dialogActions: { flexDirection: "row", gap: tokens.spacing[8], padding: tokens.spacing[20] },
});
