import { costOf, formatDuration, formatWon, tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { AppIcon } from "@/components/AppIcon";
import { PressableScale } from "@/components/PressableScale";
import type { MockApp } from "@/features/mock/data";

type AppCardProps = {
  app: MockApp;
  hourlyWage: number;
  /** 알림이 꺼진 앱은 금액을 보라 대신 흰색으로 */
  enabled: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  /** 오른쪽 벨 버튼 또는 선택 체크 */
  trailing: ReactNode;
};

/** 08 전체 앱 제어의 앱 한 줄 (gray/700, 반경 16) */
export function AppCard({
  app,
  hourlyWage,
  enabled,
  onPress,
  accessibilityLabel,
  trailing,
}: AppCardProps) {
  const used = app.todayMinutes > 0;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? app.name}
      onPress={onPress}
      style={styles.card}
    >
      <AppIcon app={app} size={28} />
      <View style={styles.text}>
        <Text variant="body1_m_16" color="common-white">
          {app.name}
        </Text>
        <View style={styles.usage}>
          {used ? (
            <>
              <Text variant="caption2_r_12" color="gray-400">
                {formatDuration(app.todayMinutes)}
              </Text>
              <Text variant="caption2_r_12" color={enabled ? "primary-200" : "common-white"}>
                {formatWon(costOf(app.todayMinutes, hourlyWage), { signed: true })}
              </Text>
            </>
          ) : (
            <Text variant="caption2_r_12" color="gray-500">
              앱 사용 전
            </Text>
          )}
        </View>
      </View>
      {trailing}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-700"],
  },
  text: { flex: 1, gap: tokens.spacing[2] },
  usage: { flexDirection: "row", gap: tokens.spacing[4] },
});
