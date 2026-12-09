import { costOf, daysPerYear, formatDuration, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Card } from "@/components/Card";
import { ChipGroup } from "@/components/ChipGroup";
import { Screen } from "@/components/Screen";
import { type Period, usageByPeriod } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";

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

const YEAR_PREFIX: Record<Period, string> = {
  day: "오늘처럼 1년 쓰면",
  week: "이번 주처럼 1년 쓰면",
  month: "11월처럼 1년 쓰면",
};

/** 1. 대시보드 · 낭비 리포트 */
export default function DashboardScreen() {
  const { hourlyWage } = useSettings();
  const [period, setPeriod] = useState<Period>("day");
  const usage = usageByPeriod[period];
  const perDay = usage.minutes / DAYS_IN[period];
  const days = daysPerYear(perDay);
  const hours = Math.floor(usage.minutes / 60);
  const minutes = usage.minutes % 60;

  return (
    <Screen inTabs scroll>
      <View style={styles.header}>
        <View>
          <Text variant="caption6_r_12" color="fg-neutral-tertiary">
            {usage.range}
          </Text>
          <Text variant="title2_b_24">낭비 리포트</Text>
        </View>
        {/* 1.1.6 새로고침: 스크린타임 연동 후 최신 사용 시간을 다시 불러온다 */}
        <Pressable accessibilityRole="button" accessibilityLabel="새로고침" style={styles.refresh}>
          <Icon name="refresh" />
        </Pressable>
      </View>

      <View style={styles.tabs}>
        <ChipGroup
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
        <Card>
          <Text variant="caption5_r_13" color="fg-neutral-tertiary">
            {`${usage.label} 낭비한 시간`}
          </Text>
          <View style={styles.summaryRow}>
            <View style={styles.duration}>
              {hours > 0 ? (
                <>
                  <Text variant="head1_b_44">{String(hours)}</Text>
                  <Text variant="title5_b_16">시간</Text>
                </>
              ) : null}
              <Text variant="head1_b_44">{String(minutes)}</Text>
              <Text variant="title5_b_16">분</Text>
            </View>
            <Text variant="title3_b_20">
              {formatWon(costOf(usage.minutes, hourlyWage), { signed: true })}
            </Text>
          </View>
        </Card>

        <Card dark>
          <View style={styles.yearHeader}>
            <Text variant="caption5_r_13" color="fg-inverse-tertiary">
              {YEAR_PREFIX[period]}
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
              {`${days}일`}
            </Text>
            <Text variant="body5_r_15" color="fg-inverse-secondary">
              을 화면 속에서
            </Text>
          </View>
          <YearDots filled={days} />
        </Card>

        <Card style={styles.projections}>
          {PROJECTIONS[period].map((p, i) => {
            const total = perDay * p.days;
            const isYear = i === PROJECTIONS[period].length - 1;
            return (
              <View key={p.label} style={[styles.projectionRow, i > 0 && styles.divider]}>
                <View style={styles.projectionLabel}>
                  <Text variant="caption6_r_12" color="fg-neutral-tertiary">
                    {p.label}
                  </Text>
                </View>
                <View style={styles.flex}>
                  <Text variant={isYear ? "sub3_b_14" : "body3_m_14"}>{formatDuration(total)}</Text>
                </View>
                <Text variant={isYear ? "title4_b_18" : "sub3_b_14"}>
                  {formatWon(costOf(total, hourlyWage), { signed: true })}
                </Text>
              </View>
            );
          })}
        </Card>
      </View>
    </Screen>
  );
}

/** 1.1.3 1년을 365칸으로 보여 주고 화면 속에서 보낸 날만큼 채운다 */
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
  tabs: {
    marginTop: tokens.spacing[12],
    padding: tokens.spacing[4],
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-primary"],
  },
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
  projectionRow: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
  },
  divider: {
    borderTopWidth: tokens.stroke[1],
    borderTopColor: tokens.color["border-neutral-disabled"],
  },
  projectionLabel: { width: 64 },
});
