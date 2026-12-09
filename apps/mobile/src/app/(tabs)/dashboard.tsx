import { costOf, daysPerYear, formatDuration, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Card } from "@/components/Card";
import { enterStagger } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { SegmentedControl } from "@/components/SegmentedControl";
import { type Period, periodInfo, usageByPeriod } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useCountUp } from "@/hooks/useCountUp";

const DAYS_IN: Record<Period, number> = { day: 1, week: 7, month: 30 };

// 1.1.4 기간별 예상. 계산식이 정해지기 전이라 지금 사용량을 그대로 곱한다.
const PROJECTIONS: Record<Period, { label: string; days: number }[]> = {
  day: [
    { label: "1주면", days: 7 },
    { label: "1달이면", days: 30 },
    { label: "1년이면", days: 365 },
  ],
  week: [
    { label: "1달이면", days: 30 },
    { label: "6개월이면", days: 182 },
    { label: "1년이면", days: 365 },
  ],
  month: [
    { label: "3개월이면", days: 91 },
    { label: "6개월이면", days: 182 },
    { label: "1년이면", days: 365 },
  ],
};

/** 1. 대시보드 · 낭비 리포트 */
export default function DashboardScreen() {
  const { hourlyWage } = useSettings();
  const [period, setPeriod] = useState<Period>("day");
  const [usage, setUsage] = useState(usageByPeriod);
  const info = periodInfo(period);
  const minutes = usage[period];
  const perDay = minutes / DAYS_IN[period];
  const days = daysPerYear(perDay);

  const shownMinutes = Math.round(useCountUp(minutes));
  const shownCost = useCountUp(costOf(minutes, hourlyWage));
  const shownDays = Math.round(useCountUp(days, 900));

  // 1.1.6 새로고침: 스크린타임 연동 전이라 사용 시간이 조금 늘어난 것처럼 보여 준다.
  const spin = useSharedValue(0);
  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));
  const refresh = () => {
    spin.value = withTiming(spin.value + 360, { duration: 600, easing: Easing.out(Easing.cubic) });
    const added = 1 + Math.floor(Math.random() * 4);
    setUsage((prev) => ({
      day: prev.day + added,
      week: prev.week + added,
      month: prev.month + added,
    }));
  };

  return (
    <Screen inTabs scroll>
      <View style={styles.header}>
        <View>
          <Text variant="caption6_r_12" color="fg-neutral-tertiary">
            {info.range}
          </Text>
          <Text variant="title2_b_24">낭비 리포트</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="새로고침"
          onPress={refresh}
          style={styles.refresh}
        >
          <Animated.View style={spinStyle}>
            <Icon name="refresh" />
          </Animated.View>
        </Pressable>
      </View>

      <View style={styles.tabs}>
        <SegmentedControl
          options={[
            { value: "day", label: "일" },
            { value: "week", label: "주" },
            { value: "month", label: "월" },
          ]}
          value={period}
          onChange={setPeriod}
        />
      </View>

      <View style={styles.sections}>
        <Animated.View entering={enterStagger(0)}>
          <Card>
            <Text variant="caption5_r_13" color="fg-neutral-tertiary">
              {`${info.label} 낭비한 시간`}
            </Text>
            <View style={styles.summaryRow}>
              <View style={styles.duration}>
                {shownMinutes >= 60 ? (
                  <>
                    <Text variant="head1_b_44">{String(Math.floor(shownMinutes / 60))}</Text>
                    <Text variant="title5_b_16">시간</Text>
                  </>
                ) : null}
                <Text variant="head1_b_44">{String(shownMinutes % 60)}</Text>
                <Text variant="title5_b_16">분</Text>
              </View>
              <Text variant="title3_b_20">{formatWon(shownCost, { signed: true })}</Text>
            </View>
          </Card>
        </Animated.View>

        <Animated.View entering={enterStagger(1)}>
          <Card dark>
            <View style={styles.yearHeader}>
              <Text variant="caption5_r_13" color="fg-inverse-tertiary">
                {`${period === "day" ? "오늘" : period === "week" ? "이번 주" : info.label}처럼 1년 쓰면`}
              </Text>
              <Text variant="caption6_r_12" color="fg-inverse-tertiary">
                ● 1칸 = 하루
              </Text>
            </View>
            <View style={styles.yearTitle}>
              <Text variant="body5_r_15" color="fg-inverse-secondary">
                1년 중
              </Text>
              <Text variant="head2_b_36" color="fg-inverse-primary">
                {`${shownDays}일`}
              </Text>
              <Text variant="body5_r_15" color="fg-inverse-secondary">
                을 화면 속에서
              </Text>
            </View>
            <YearDots filled={shownDays} />
          </Card>
        </Animated.View>

        <Animated.View entering={enterStagger(2)}>
          <Card style={styles.projections}>
            {PROJECTIONS[period].map((p, i) => {
              const total = perDay * p.days;
              const isYear = i === PROJECTIONS[period].length - 1;
              return (
                <View
                  key={`${period}-${p.label}`}
                  style={[styles.projectionRow, i > 0 && styles.divider]}
                >
                  <View style={styles.projectionLabel}>
                    <Text variant="caption6_r_12" color="fg-neutral-tertiary">
                      {p.label}
                    </Text>
                  </View>
                  <View style={styles.flex}>
                    <Text variant={isYear ? "sub3_b_14" : "body3_m_14"}>
                      {formatDuration(total)}
                    </Text>
                  </View>
                  <Text variant={isYear ? "title4_b_18" : "sub3_b_14"}>
                    {formatWon(costOf(total, hourlyWage), { signed: true })}
                  </Text>
                </View>
              );
            })}
          </Card>
        </Animated.View>
      </View>
    </Screen>
  );
}

/** 1.1.3 1년을 365칸으로 보여 주고 화면 속에서 보낸 날만큼 채운다 (숫자가 올라가는 동안 칸도 차오른다) */
function YearDots({ filled }: { filled: number }) {
  return (
    <View style={styles.dots} accessibilityLabel={`365일 중 ${filled}일`}>
      {Array.from({ length: 365 }, (_, day) => (
        <View
          // biome-ignore lint/suspicious/noArrayIndexKey: 칸 위치가 곧 날짜라 순서가 바뀌지 않는다.
          key={day}
          style={[styles.dot, day < filled ? styles.dotFilled : styles.dotEmpty]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    marginTop: tokens.spacing[16],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  refresh: {
    width: 44,
    height: 44,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-primary"],
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: { marginTop: tokens.spacing[12] },
  sections: { marginTop: tokens.spacing[12], gap: tokens.spacing[16] },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  duration: { flexDirection: "row", alignItems: "baseline", gap: tokens.spacing[4] },
  yearHeader: { flexDirection: "row", justifyContent: "space-between" },
  yearTitle: { flexDirection: "row", alignItems: "baseline", gap: tokens.spacing[6] },
  dots: { flexDirection: "row", flexWrap: "wrap", gap: 3 },
  dot: { width: 8, height: 8, borderRadius: tokens.radius.pill },
  dotFilled: { backgroundColor: tokens.color["fg-inverse-primary"] },
  dotEmpty: { backgroundColor: tokens.palette["white-alpha-200"] },
  projections: { paddingVertical: tokens.spacing[6], gap: 0 },
  projectionRow: { height: 50, flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
  divider: {
    borderTopWidth: tokens.stroke[1],
    borderTopColor: tokens.color["border-neutral-disabled"],
  },
  projectionLabel: { width: 64 },
});
