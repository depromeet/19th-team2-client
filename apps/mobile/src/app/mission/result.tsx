import { costOf, formatDuration, formatWon, tokens } from "@team2/shared";
import { Button, Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { Screen } from "@/components/Screen";
import { useIsPreview } from "@/features/mission/MissionShell";
import { recommendedApps } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useCountUp } from "@/hooks/useCountUp";

/** 3.4.1 멈추기·계속 사용: 같은 사용량이 7일 이어질 때의 주간 예상을 보여 준다 */
export default function MissionResultScreen() {
  const { hourlyWage, recordMission } = useSettings();
  const preview = useIsPreview();
  const app = recommendedApps[0];
  const weekMinutes = (app?.todayMinutes ?? 0) * 7;
  const weekCost = costOf(weekMinutes, hourlyWage);
  const shownCost = useCountUp(weekCost, 900);
  if (!app) return null;

  const done = (stopped: boolean) => {
    // 3.4.2 미션 탭 현황에 반영. 미리 해보기는 기록하지 않는다 (3.1.4)
    if (!preview) recordMission(stopped);
    router.dismissTo("/missions");
  };

  return (
    <Screen
      footer={
        <>
          <Button label="멈추기" onPress={() => done(true)} />
          <Pressable
            accessibilityRole="button"
            onPress={() => done(false)}
            style={styles.keepUsing}
          >
            <Text variant="caption2_r_12" color="fg-neutral-tertiary">
              계속 사용하기
            </Text>
          </Pressable>
        </>
      }
    >
      <View style={styles.top}>
        <Animated.View entering={ZoomIn.delay(100).springify().damping(10)} style={styles.check}>
          <View style={styles.checkInner}>
            <Icon name="check" color="fg-inverse-primary" />
          </View>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(250).duration(360)}>
          <Text variant="title1_b_28" align="center">
            {preview ? "미리 해보기를\n마쳤어요" : `${app.name}을\n계속 사용할까요?`}
          </Text>
        </Animated.View>
      </View>
      <Animated.View entering={FadeInDown.delay(450).duration(360)} style={styles.bottom}>
        <View style={styles.center}>
          <Text variant="body1_m_14" color="fg-neutral-secondary">
            이대로 계속 사용하면
          </Text>
          <Text variant="title1_b_28">{formatWon(shownCost, { signed: true })}</Text>
        </View>
        <Text variant="caption2_r_12" color="fg-neutral-tertiary">
          오늘과 같은 사용량이 7일 이어질 때
        </Text>
        <View style={styles.week}>
          <View style={styles.flex}>
            <Text variant="caption2_r_12" color="fg-neutral-tertiary">
              주간 예상 시간
            </Text>
            <Text variant="title3_b_20">{formatDuration(weekMinutes)}</Text>
          </View>
          <Text variant="title3_b_20" color="fg-neutral-disabled">
            =
          </Text>
          <View style={styles.flex}>
            <Text variant="caption2_r_12" color="fg-neutral-tertiary">
              주간 예상 금액
            </Text>
            <Text variant="title3_b_20">{formatWon(weekCost)}</Text>
          </View>
        </View>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { marginTop: tokens.spacing[64], alignItems: "center", gap: tokens.spacing[24] },
  check: {
    width: 64,
    height: 64,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-brand-weak"],
    alignItems: "center",
    justifyContent: "center",
  },
  checkInner: {
    width: 44,
    height: 44,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-brand-solid"],
    alignItems: "center",
    justifyContent: "center",
  },
  bottom: { flex: 1, justifyContent: "flex-end", gap: tokens.spacing[12] },
  center: { alignItems: "center", gap: tokens.spacing[4], marginBottom: tokens.spacing[24] },
  week: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  keepUsing: { alignSelf: "center", padding: tokens.spacing[8] },
});
