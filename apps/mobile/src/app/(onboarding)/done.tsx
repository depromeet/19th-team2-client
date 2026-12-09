import { formatWon, tokens } from "@team2/shared";
import { Button, Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { Screen } from "@/components/Screen";
import { TopBar } from "@/components/TopBar";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 0.4.4 온보딩 완료 */
export default function DoneScreen() {
  const { limits, hourlyWage } = useSettings();
  const count = Object.values(limits).filter((limit) => limit.enabled).length;
  return (
    <Screen
      background="bg-neutral-primary"
      header={<TopBar back />}
      footer={<Button label="다음" onPress={() => router.replace("/dashboard")} />}
    >
      <View style={styles.center}>
        <Animated.View entering={ZoomIn.springify().damping(10)} style={styles.check}>
          <Icon name="check" size={28} color="fg-inverse-primary" />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.texts}>
          <Text variant="title2_b_24" align="center">
            준비가 끝났어요
          </Text>
          <Text variant="body2_r_14" color="fg-neutral-tertiary" align="center">
            {"이제 흘려보낸 시간을\n돈으로 보여드려요"}
          </Text>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(450).duration(400)} style={styles.summary}>
          <Text variant="caption1_m_12" color="fg-neutral-secondary">
            {`제한 앱 ${count}개 · 시급 ${formatWon(hourlyWage)}`}
          </Text>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: tokens.spacing[32] },
  check: {
    width: 44,
    height: 44,
    borderRadius: tokens.radius[8],
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color["bg-brand-solid"],
  },
  texts: { gap: tokens.spacing[8] },
  summary: {
    paddingHorizontal: tokens.spacing[24],
    paddingVertical: tokens.spacing[6],
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["gray-70"],
  },
});
