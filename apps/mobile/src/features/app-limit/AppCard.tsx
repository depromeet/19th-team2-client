import { costOf, formatCurrency, formatDuration, tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { AppIcon } from "@/components/AppIcon";
import { AppName } from "@/components/AppName";
import { PressableScale } from "@/components/PressableScale";
import type { TrackedApp } from "@/features/screen-time/types";

type AppCardProps = {
  app: TrackedApp;
  /** 오늘 유효 사용 시간 (분) */
  minutes: number;
  hourlyWage: number;
  onPress: () => void;
  accessibilityLabel?: string;
  /** 오른쪽 벨 버튼 또는 선택 체크 */
  trailing: ReactNode;
};

/** 08 앱 관리·앱 편집의 앱 한 줄 (gray/800, 반경 16) */
export function AppCard({
  app,
  minutes,
  hourlyWage,
  onPress,
  accessibilityLabel,
  trailing,
}: AppCardProps) {
  const used = minutes > 0;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (app.name || "앱")}
      onPress={onPress}
      style={styles.card}
    >
      <AppIcon app={app} size={36} />
      <View style={styles.text}>
        <AppName app={app} variant="body1_m_16" color="gray-50" />
        <View style={styles.usage}>
          {used ? (
            <>
              <Text variant="caption2_r_12" color="primary-200">
                {formatCurrency(costOf(minutes, hourlyWage))}
              </Text>
              <Text variant="caption2_r_12" color="gray-400">
                {formatDuration(minutes)}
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
    backgroundColor: tokens.palette["gray-800"],
  },
  text: { flex: 1, gap: tokens.spacing[2] },
  usage: { flexDirection: "row", gap: tokens.spacing[2] },
});
