import { formatDuration, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { StyleSheet, View } from "react-native";
import { AppIcon } from "@/components/AppIcon";
import { AppName } from "@/components/AppName";
import { PressableScale } from "@/components/PressableScale";
import type { TrackedApp } from "@/features/screen-time/types";
import type { UsageRecord } from "@/features/settings/dayCost";

type AppCardProps = {
  app: TrackedApp;
  usage: UsageRecord;
  intervalMinutes: number;
  onPress: () => void;
};

/** 3.3.3 앱 관리의 앱 카드: 위는 오늘 사용 시간·금액, 아래는 알림 주기 */
export function AppCard({ app, usage, intervalMinutes, onPress }: AppCardProps) {
  const interval = `${formatDuration(intervalMinutes)}마다 알림`;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${app.name || "앱"}, 오늘 ${formatDuration(usage.minutes)}, ${interval}`}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.usage}>
        <AppIcon app={app} size={28} />
        <View style={styles.text}>
          <AppName app={app} variant="body1_m_16" color="gray-800" />
          <Text variant="caption2_r_12" color="gray-400">
            {formatDuration(usage.minutes)}
          </Text>
        </View>
        <Text variant="body1_m_16" color="gray-600">
          {formatWon(usage.cost, { signed: true })}
        </Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.interval}>
        <Icon name="bell-fill" size={16} color="gray-400" />
        <Text variant="caption2_r_12" color="gray-500">
          {interval}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: tokens.radius[20],
    overflow: "hidden",
    backgroundColor: tokens.palette["common-white"],
    experimental_backgroundImage: `radial-gradient(ellipse 60% 60% at 50% 100%, ${tokens.palette["gray-100"]}99 0%, ${tokens.palette["gray-100"]}00 100%)`,
  },
  usage: {
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[16],
  },
  text: { flex: 1 },
  divider: {
    height: 1,
    experimental_backgroundImage: `linear-gradient(90deg, ${tokens.palette["gray-200"]}00 0%, ${tokens.palette["gray-200"]} 50%, ${tokens.palette["gray-200"]}00 100%)`,
  },
  interval: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing[4],
  },
});
