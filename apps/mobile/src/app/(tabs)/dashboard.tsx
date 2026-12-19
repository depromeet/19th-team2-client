import { costOf, formatCurrency, formatDuration, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppIcon } from "@/components/AppIcon";
import { AppName } from "@/components/AppName";
import { enterStagger } from "@/components/motion";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { Toast, useToast } from "@/components/Toast";
import { screenTimeMode } from "@/features/screen-time/screenTime";
import { useTodayUsage } from "@/features/screen-time/useTodayUsage";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useCountUp } from "@/hooks/useCountUp";

const orb = require("../../../assets/images/home/orb.png");
const yearBg = require("../../../assets/images/home/year-card-bg.png");
const yearGlow = require("../../../assets/images/home/year-card-glow.png");

// 1.1.4 기간별 예상. 계산식이 정해지기 전이라 오늘 사용량을 그대로 곱한다.
const PROJECTIONS = [
  { label: "1주면", days: 7 },
  { label: "1달이면", days: 30 },
];

// 어제 같은 시각까지 쓴 시간. 목업에서만 가짜 값으로 보여 준다.
const YESTERDAY_MINUTES = 50;

function comparison(minutes: number) {
  // 1.1.5 어제 같은 시각까지의 기록은 아직 쌓지 않아서, 실제 스크린타임에서는 비교 데이터 없음(—)으로 둔다
  if (screenTimeMode !== "mock")
    return { message: "어제 기록이 아직 없어요", arrow: "", rate: null };
  if (minutes === 0) return { message: "오늘은 아직 사용하지 않았어요", arrow: "↓", rate: 100 };
  const diff = minutes - YESTERDAY_MINUTES;
  const rate = Math.round((Math.abs(diff) / YESTERDAY_MINUTES) * 100);
  return diff >= 0
    ? { message: `어제 이 시간보다 ${formatDuration(diff)} 더 봤어요`, arrow: "↑", rate }
    : { message: `어제 이 시간보다 ${formatDuration(-diff)} 덜 봤어요`, arrow: "↓", rate };
}

function todayLabel(date = new Date()) {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

/** 1. 홈 (HandOff UI > 최종 MVP > 1.홈) */
export default function DashboardScreen() {
  const { hourlyWage, registeredApps } = useSettings();
  const usage = useTodayUsage();
  const minutes = usage.total;
  const [open, setOpen] = useState(false);
  const shownCost = useCountUp(costOf(minutes, hourlyWage));
  const shownYear = useCountUp(costOf(minutes * 365, hourlyWage), 900);
  const compare = comparison(minutes);
  const minutesOf = (id: string) => usage.byApp[id] ?? 0;
  const topApps = registeredApps
    .filter((app) => minutesOf(app.id) > 0)
    .sort((a, b) => minutesOf(b.id) - minutesOf(a.id))
    .slice(0, 3);

  const toast = useToast();
  const { notice } = useLocalSearchParams<{ notice?: string }>();
  // 삭제한 앱의 상세 화면으로 들어오려 하면 홈으로 돌려보내고 알려 준다
  useEffect(() => {
    if (notice !== "unmanaged") return;
    toast.show({ icon: "alert", text: "현재 관리 중인 앱이 아니에요" });
    router.setParams({ notice: undefined });
  }, [notice, toast.show]);

  // 1.1.6 새로고침 (목업은 사용 시간이 조금 늘어난 것처럼 보여 준다)
  const spin = useSharedValue(0);
  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));
  const refresh = () => {
    spin.value = withTiming(spin.value + 360, { duration: 600, easing: Easing.out(Easing.cubic) });
    if (!usage.refresh()) {
      toast.show({ icon: "alert", text: "사용 기록을 불러오지 못했어요" });
    }
  };

  const chevron = useSharedValue(0);
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${chevron.value}deg` }] }));
  const toggle = () => {
    chevron.value = withTiming(open ? 0 : 180, { duration: 220 });
    setOpen(!open);
  };

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.flex} edges={["top"]}>
        {/* Figma top-nav state=logo */}
        <View style={styles.topNav}>
          <View style={styles.titleRow}>
            <Text variant="sub3_m_18" color="gray-50">
              오늘의 낭비
            </Text>
            <Text variant="body1_m_16" color="gray-500">
              {todayLabel()}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="새로고침"
            onPress={refresh}
            style={styles.iconButton}
          >
            <Animated.View style={spinStyle}>
              <Icon name="arrows" color="gray-300" />
            </Animated.View>
          </Pressable>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* Card/UsageComparison */}
          <Animated.View entering={enterStagger(0)} style={styles.comparison}>
            <View style={styles.flex}>
              <Text variant="body2_r_16" color="gray-100" numberOfLines={1}>
                {compare.message}
              </Text>
            </View>
            <Text variant="body2_r_16" color="white-alpha-500">
              {compare.rate === null ? "—" : `${compare.arrow}${compare.rate}%`}
            </Text>
          </Animated.View>

          <Animated.View entering={enterStagger(1)} style={styles.today}>
            {/* Figma는 영상(점으로 된 구)을 LIGHTEN으로 겹친다. 영상 원본을 받기 전까지 첫 프레임을 쓴다 */}
            <View style={styles.orbWrap}>
              <Image source={orb} style={styles.orb} contentFit="contain" />
            </View>
            <View style={styles.todayText}>
              <Text variant="body1_m_16" color="gray-300">
                {formatDuration(minutes)}
              </Text>
              <Text variant="head3_b_32" color="gray-50">
                {formatCurrency(shownCost)}
              </Text>
            </View>
          </Animated.View>

          {/* Card/YearAccordion */}
          <Animated.View entering={enterStagger(2)} layout={LinearTransition} style={styles.year}>
            <View style={styles.yearCard}>
              <Image source={yearBg} style={StyleSheet.absoluteFill} contentFit="cover" />
              {/* Figma는 같은 Edge glow를 두 겹 쌓는다 */}
              <Image source={yearGlow} style={StyleSheet.absoluteFill} contentFit="cover" />
              <Image source={yearGlow} style={StyleSheet.absoluteFill} contentFit="cover" />
              <Text variant="body1_m_16" color="gray-100">
                1년 동안 쌓이면
              </Text>
              <View style={styles.yearBottom}>
                <View style={styles.yearMetrics}>
                  <Text variant="head2_b_36" color="gray-100">
                    {formatCurrency(shownYear)}
                  </Text>
                  <Text variant="body1_m_16" color="gray-300">
                    {formatDuration(minutes * 365)}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={open ? "기간별 예상 접기" : "기간별 예상 펼치기"}
                  onPress={toggle}
                  style={styles.arrowButton}
                >
                  <Animated.View style={chevronStyle}>
                    <Icon name="arrow-down" color="gray-50" />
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
                {PROJECTIONS.map((p) => (
                  <View key={p.label} style={styles.detailCard}>
                    <Text variant="body1_m_16" color="gray-400">
                      {p.label}
                    </Text>
                    <View style={styles.detailValue}>
                      <Text variant="sub2_m_20" color="gray-50" numberOfLines={1}>
                        {formatCurrency(costOf(minutes * p.days, hourlyWage))}
                      </Text>
                      <Text variant="body1_m_16" color="gray-300">
                        {formatDuration(minutes * p.days)}
                      </Text>
                    </View>
                  </View>
                ))}
              </Animated.View>
            ) : null}
          </Animated.View>

          {/* Card (가장 많이 사용한 앱) */}
          <Animated.View entering={enterStagger(3)} layout={LinearTransition} style={styles.apps}>
            <View style={styles.appsHeader}>
              <Text variant="body2_r_16" color="gray-100">
                가장 많이 사용한 앱
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/apps")}
                style={styles.moreButton}
              >
                <Text variant="body1_m_16" color="gray-300">
                  전체보기
                </Text>
              </Pressable>
            </View>
            {topApps.length > 0 ? (
              <View style={styles.appList}>
                {topApps.map((app) => (
                  <View key={app.id} style={styles.appItem}>
                    <AppIcon app={app} size={36} />
                    <View style={styles.appRow}>
                      <View style={styles.flex}>
                        <AppName app={app} variant="body1_m_16" color="gray-50" />
                      </View>
                      <View style={styles.appValue}>
                        <Text variant="body1_m_16" color="gray-100">
                          {formatCurrency(costOf(minutesOf(app.id), hourlyWage))}
                        </Text>
                        <Text variant="caption2_r_12" color="gray-400">
                          {formatDuration(minutesOf(app.id))}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyApps}>
                <Text variant="body2_r_16" color="gray-500" align="center">
                  아직 사용한 앱이 없어요
                </Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // Figma: gray/1000 위에 primary/400 원형 그라데이션 10%
  root: {
    flex: 1,
    backgroundColor: tokens.palette["gray-1000"],
    experimental_backgroundImage: `radial-gradient(ellipse 120% 60% at 80% 45%, ${tokens.palette["primary-400"]}1A 0%, ${tokens.palette["primary-400"]}00 100%)`,
  },
  topNav: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
    paddingLeft: tokens.spacing["side-margin"],
    paddingRight: tokens.spacing[8],
  },
  titleRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
  iconButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  container: {
    gap: tokens.spacing["section-gap"],
    paddingTop: tokens.spacing["top-margin"],
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingBottom: TAB_BAR_HEIGHT + tokens.spacing["bottom-margin"],
  },
  comparison: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    paddingVertical: tokens.spacing[10],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.palette["gray-800"],
  },
  today: { alignItems: "center", gap: tokens.spacing[2] },
  orbWrap: { width: 220, height: 220, mixBlendMode: "lighten" },
  orb: { width: 220, height: 220 },
  todayText: { alignItems: "center", gap: tokens.spacing[2] },
  year: { gap: tokens.spacing[12] },
  yearCard: {
    gap: tokens.spacing[40],
    paddingTop: tokens.spacing[24],
    paddingRight: tokens.spacing[16],
    paddingBottom: tokens.spacing[12],
    paddingLeft: tokens.spacing[24],
    borderRadius: tokens.radius[32],
    overflow: "hidden",
  },
  yearBottom: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[40] },
  yearMetrics: { flex: 1, gap: tokens.spacing[4], paddingBottom: tokens.spacing[10] },
  arrowButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  details: { flexDirection: "row", gap: tokens.spacing[8] },
  detailCard: {
    flex: 1,
    gap: tokens.spacing[24],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[24],
    backgroundColor: tokens.palette["gray-800"],
  },
  detailValue: { gap: tokens.spacing[2] },
  apps: { gap: tokens.spacing[12] },
  appsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: tokens.spacing[4],
  },
  moreButton: { padding: tokens.spacing[4] },
  appList: {
    gap: tokens.spacing[8],
    padding: tokens.spacing[8],
    borderRadius: tokens.radius[24],
    backgroundColor: tokens.palette["gray-800"],
  },
  appItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
    padding: tokens.spacing[12],
    borderRadius: tokens.radius[16],
  },
  appRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacing[4],
  },
  appValue: { alignItems: "flex-end", gap: tokens.spacing[2] },
  emptyApps: {
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["gray-800"],
  },
});
