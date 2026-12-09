import { costOf, formatDuration, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { enterStagger } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { periodInfo, usageByPeriod } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useCountUp } from "@/hooks/useCountUp";

const coinDots = require("../../../assets/images/coin-dots.svg");

// 1.1.4 기간별 예상. 계산식이 정해지기 전이라 오늘 사용량을 그대로 곱한다.
const PROJECTIONS = [
  { label: "1주면", days: 7 },
  { label: "1달이면", days: 30 },
  { label: "1년이면", days: 365 },
];

// 어제 대비 증감률. 기록이 쌓이기 전까지는 가짜 값으로 보여 준다.
const YESTERDAY_MINUTES = 67;

/** 1. 홈 · 오늘의 낭비 (HandOff 프리런칭 home) */
export default function DashboardScreen() {
  const { hourlyWage } = useSettings();
  const [minutes, setMinutes] = useState(usageByPeriod.day);
  const [open, setOpen] = useState(true);
  const cost = costOf(minutes, hourlyWage);
  const shownCost = useCountUp(cost);
  const shownYear = useCountUp(costOf(minutes * 365, hourlyWage), 900);
  const change = Math.round(((minutes - YESTERDAY_MINUTES) / YESTERDAY_MINUTES) * 100);

  // 1.1.6 새로고침: 스크린타임 연동 전이라 사용 시간이 조금 늘어난 것처럼 보여 준다.
  const spin = useSharedValue(0);
  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));
  const refresh = () => {
    spin.value = withTiming(spin.value + 360, { duration: 600, easing: Easing.out(Easing.cubic) });
    setMinutes((m) => m + 1 + Math.floor(Math.random() * 4));
  };

  const chevron = useSharedValue(0);
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${chevron.value}deg` }] }));
  const toggle = () => {
    chevron.value = withTiming(open ? 180 : 0, { duration: 220 });
    setOpen(!open);
  };

  return (
    <View style={styles.root}>
      <Screen inTabs scroll background="transparent">
        <View style={styles.header}>
          <Text variant="title3_b_20">{periodInfo("day").range.replace(/ \(.\)$/, "")}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="새로고침"
            hitSlop={8}
            onPress={refresh}
          >
            <Animated.View style={spinStyle}>
              <Icon name="refresh" />
            </Animated.View>
          </Pressable>
        </View>

        <Animated.View entering={enterStagger(0)} style={styles.today}>
          <View style={styles.inline}>
            <Text variant="body1_m_14">오늘의 낭비</Text>
            <Text variant="body2_r_14" color="fg-neutral-tertiary">
              {formatDuration(minutes)}
            </Text>
          </View>
          <View style={styles.amountRow}>
            <Text variant="head3_b_32">{formatWon(shownCost, { signed: true })}</Text>
            <Text variant="body1_m_14" color="fg-brand-primary">
              {`${change >= 0 ? "↑" : "↓"}${Math.abs(change)}%`}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={enterStagger(1)} layout={LinearTransition} style={styles.cardWrap}>
          {/* Figma 컴포넌트 Card/Projected Loss */}
          <View style={styles.projected}>
            <Image source={coinDots} style={styles.coin} contentFit="contain" />
            <View style={styles.projectedBottom}>
              <View>
                <Text variant="caption1_m_12" color="fg-brand-contrast">
                  1년 동안 쌓이면
                </Text>
                <Text variant="head3_b_32" color="fg-brand-contrast">
                  {formatWon(shownYear, { signed: true })}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={open ? "상세 내역 접기" : "상세 내역 펼치기"}
                hitSlop={8}
                onPress={toggle}
              >
                <Animated.View style={chevronStyle}>
                  <View style={styles.chevronUp}>
                    <Icon name="chevron-down" color="fg-neutral-tertiary" />
                  </View>
                </Animated.View>
              </Pressable>
            </View>
          </View>

          {open ? (
            <Animated.View
              entering={FadeIn.duration(200)}
              exiting={FadeOut.duration(150)}
              style={styles.details}
            >
              {PROJECTIONS.map((p) => {
                const total = minutes * p.days;
                return (
                  <View key={p.label} style={styles.detailRow}>
                    <View>
                      <Text variant="caption2_r_12" color="fg-neutral-tertiary">
                        {p.label}
                      </Text>
                      <Text variant="body1_m_14">{formatDuration(total)}</Text>
                    </View>
                    <Text variant="body1_m_14" color="fg-brand-primary">
                      {formatWon(costOf(total, hourlyWage), { signed: true })}
                    </Text>
                  </View>
                );
              })}
            </Animated.View>
          ) : null}
        </Animated.View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  // Figma color style "radial": gray/50 위에 파란 원형 그라데이션
  root: {
    flex: 1,
    backgroundColor: tokens.palette["gray-50"],
    experimental_backgroundImage: `radial-gradient(ellipse 80% 45% at 50% 22%, ${tokens.palette["primary-200"]} 0%, transparent 100%)`,
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  today: { marginTop: tokens.spacing[8], gap: tokens.spacing[4] },
  inline: { flexDirection: "row", alignItems: "baseline", gap: tokens.spacing[4] },
  amountRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  cardWrap: {
    marginTop: tokens.spacing[20],
    padding: tokens.spacing[4],
    borderRadius: tokens.radius[24],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  projected: {
    height: 238,
    borderRadius: tokens.radius[20],
    padding: tokens.spacing[16],
    justifyContent: "flex-end",
    overflow: "hidden",
    experimental_backgroundImage: `linear-gradient(160deg, ${tokens.palette["primary-600"]} 0%, ${tokens.palette["primary-300"]} 55%, ${tokens.palette["gray-100"]} 100%)`,
  },
  coin: {
    position: "absolute",
    top: 20,
    alignSelf: "center",
    width: 192,
    height: 190,
    opacity: 0.85,
  },
  projectedBottom: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  chevronUp: { transform: [{ rotate: "180deg" }] },
  details: {
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
    gap: tokens.spacing[12],
  },
  detailRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
});
