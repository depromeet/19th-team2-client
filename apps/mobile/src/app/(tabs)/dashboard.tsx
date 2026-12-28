import { costOf, formatDuration, formatNumber, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { type ReactNode, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SmallButton } from "@/components/ActionButton";
import { AppIcon } from "@/components/AppIcon";
import { AppName } from "@/components/AppName";
import { enterStagger } from "@/components/motion";
import { Toast, useToast } from "@/components/Toast";
import { track } from "@/features/analytics/analytics";
import { sortApps } from "@/features/app-limit/sortApps";
import { requestAccess, useScreenTimeAccess } from "@/features/screen-time/access";
import { startOfDay } from "@/features/screen-time/schedule";
import { useTodayUsage } from "@/features/screen-time/useTodayUsage";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useCountUp } from "@/hooks/useCountUp";

// 1.1.3 오늘과 똑같이 매일 쓴다고 보고 곱한다
const PROJECTIONS = [
  { label: "일주일 뒤에는", days: 7, dot: "primary-alpha-200" },
  { label: "한 달 뒤에는", days: 30, dot: "primary-alpha-300" },
  { label: "일년 뒤에는", days: 365, dot: "primary-alpha-400" },
] as const;

const TOP_APPS = 3;
const EMPTY_ICONS = 4;
const REFRESH_MS = 500;

const todayLabel = (date = new Date()) => `${date.getMonth() + 1}월 ${date.getDate()}일`;

/** 당일 미사용 경과 시간. 자정부터 지금까지 */
function idleLabel(now = new Date()) {
  const minutes = Math.floor((now.getTime() - startOfDay(now).getTime()) / 60_000);
  return minutes < 60 ? `${minutes}분` : `${Math.floor(minutes / 60)}시간`;
}

/** 1. 홈. 오늘 쓴 시간이 없으면 1.1.6 앱 사용량 없음 화면이 된다 */
export default function DashboardScreen() {
  const usage = useTodayUsage();
  const { allowed } = useScreenTimeAccess();
  const toast = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const { notice } = useLocalSearchParams<{ notice?: string }>();

  // 삭제한 앱의 상세 화면으로 들어오려 하면 홈으로 돌려보내고 알려 준다
  useEffect(() => {
    if (notice !== "unmanaged") return;
    toast.show({ icon: "alert", text: "현재 관리 중인 앱이 아니에요" });
    router.setParams({ notice: undefined });
  }, [notice, toast.show]);

  const refresh = () => {
    setRefreshing(true);
    const ok = usage.refresh();
    // 바로 읽혀서 로딩이 번쩍이고 사라지지 않게 잠깐 보여 준다
    setTimeout(() => {
      setRefreshing(false);
      if (!ok) {
        track("app_error", { error_type: "home_refresh_failed" });
        toast.show({ icon: "alert", text: "새로고침에 실패했어요" });
      }
    }, REFRESH_MS);
  };

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={tokens.palette["primary-300"]}
            colors={[tokens.palette["primary-300"]]}
          />
        }
      >
        {allowed === false ? (
          <NoAccess />
        ) : usage.total.minutes > 0 ? (
          <Report usage={usage} />
        ) : usage.ready ? (
          <NoUsage />
        ) : (
          <Hero height={HERO_HEIGHT} />
        )}
      </ScrollView>
      <Toast message={toast.message} />
    </View>
  );
}

const heroImage = require("../../../assets/images/home/hero.png");

const HERO_HEIGHT = 454;
const EMPTY_HERO_HEIGHT = 407;

/** 상단 그래픽(시안 home-hero)과 오늘 날짜 */
function Hero({ height, children }: { height: number; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.hero, { height, paddingTop: insets.top }]}>
      <Image source={heroImage} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={styles.date}>
        <Text variant="body1_m_16" color="gray-600">
          {todayLabel()}
        </Text>
      </View>
      {children}
    </View>
  );
}

function Report({ usage }: { usage: ReturnType<typeof useTodayUsage> }) {
  const { minutes, cost } = usage.total;
  const { hourlyWage } = useSettings();
  const shownCost = useCountUp(cost);
  // 어제 기록이 없으면 비교 문구를 보여 주지 않는다 (1.1.4)
  const diff =
    usage.yesterdayMinutes === null ? null : cost - costOf(usage.yesterdayMinutes, hourlyWage);

  return (
    <>
      <Hero height={HERO_HEIGHT}>
        <Animated.View entering={enterStagger(0)} style={styles.today}>
          <View style={styles.flex}>
            <View style={styles.amount} accessible accessibilityLabel={`오늘 ${formatWon(cost)}`}>
              <Text variant="head3_b_32" color="black-alpha-900">
                {`-${formatNumber(shownCost)}`}
              </Text>
              <Text variant="title1_b_28" color="black-alpha-900">
                원
              </Text>
            </View>
            {diff === null ? null : <Comparison diff={diff} />}
          </View>
          <View style={styles.chip}>
            <Text variant="caption2_r_12" color="gray-600">
              {formatDuration(minutes)}
            </Text>
          </View>
        </Animated.View>
        <Animated.View entering={enterStagger(1)} style={styles.timeline}>
          <View style={styles.line} />
          {PROJECTIONS.map(({ label, days, dot }) => (
            <View key={label} style={styles.projection}>
              <View style={[styles.dot, { backgroundColor: tokens.palette[dot] }]}>
                <View style={styles.dotCore} />
              </View>
              <View style={styles.flex}>
                <Text variant="body1_m_14" color="gray-600">
                  {label}
                </Text>
              </View>
              <Text variant="body1_m_16" color="gray-600">
                {formatWon(cost * days, { signed: true })}
              </Text>
            </View>
          ))}
        </Animated.View>
      </Hero>

      <Animated.View entering={enterStagger(2)} style={styles.apps}>
        <View style={styles.appsHeader}>
          <Text variant="title5_b_16" color="gray-600">
            오늘 사용이 많은 앱
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="앱 관리 더보기"
            hitSlop={8}
            onPress={() => {
              track("button_click", { button_name: "view_all" });
              router.push("/apps");
            }}
            style={styles.more}
          >
            <Text variant="body1_m_14" color="gray-500">
              더보기
            </Text>
            <Icon name="chevron-right" size={16} color="gray-500" />
          </Pressable>
        </View>
        <View style={styles.appList}>
          {usage.used.slice(0, TOP_APPS).map(({ app, usage: record }) => (
            <View key={app.id} style={styles.appRow}>
              <AppIcon app={app} size={28} />
              <View style={styles.flex}>
                <AppName app={app} variant="body1_m_16" color="gray-700" />
                <Text variant="caption2_r_12" color="gray-400">
                  {formatDuration(record.minutes)}
                </Text>
              </View>
              <Text variant="body1_m_16" color="gray-600">
                {formatWon(record.cost, { signed: true })}
              </Text>
            </View>
          ))}
        </View>
      </Animated.View>
    </>
  );
}

function Comparison({ diff }: { diff: number }) {
  if (diff === 0) {
    return (
      <Text variant="body2_r_16" color="black-alpha-800">
        어제와 같은 금액을 썼어요
      </Text>
    );
  }
  return (
    <View style={styles.comparison} accessible>
      <Text variant="body2_r_16" color="black-alpha-800">
        {"어제보다 "}
      </Text>
      <Text variant="body2_r_16" color="primary-500">
        {formatWon(Math.abs(diff))}
      </Text>
      <Text variant="body2_r_16" color="black-alpha-800">
        {diff > 0 ? " 더 썼어요" : " 덜 썼어요"}
      </Text>
    </View>
  );
}

/** 사용 시간 접근 권한이 없을 때. 금액 대신 권한을 켜는 길을 보여 준다 */
function NoAccess() {
  return (
    <Hero height={EMPTY_HERO_HEIGHT}>
      <Animated.View entering={enterStagger(0)} style={styles.noAccess}>
        <Text variant="sub2_m_20" color="gray-800" align="center">
          사용 시간을 볼 수 없어요
        </Text>
        <Text variant="body2_r_14" color="black-alpha-700" align="center">
          {"스크린타임 권한을 허용하면\n쓴 시간을 금액으로 보여드려요"}
        </Text>
        <SmallButton
          label="권한 허용하기"
          onPress={() => {
            requestAccess().catch(() => {});
          }}
        />
      </Animated.View>
    </Hero>
  );
}

/** 1.1.6 앱 사용량 없음 */
function NoUsage() {
  const { registeredApps, limits } = useSettings();
  const icons = sortApps(registeredApps, limits, {}).slice(0, EMPTY_ICONS);
  return (
    <>
      <Hero height={EMPTY_HERO_HEIGHT}>
        <Animated.View entering={enterStagger(0)} style={styles.idle}>
          <Text variant="body1_m_14" color="black-alpha-700" align="center">
            앱을 사용하지 않은 지 벌써
          </Text>
          <Text variant="head1_b_44" color="gray-800" align="center">
            {idleLabel()}
          </Text>
          <View style={styles.praise}>
            <Text variant="sub3_m_18" color="black-alpha-800" align="center">
              {"지금까지 잘하고 있어요!\n이대로 계속 시간을 아껴봐요"}
            </Text>
          </View>
        </Animated.View>
      </Hero>
      <Animated.View entering={enterStagger(1)} style={styles.apps}>
        <Text variant="sub3_m_18" color="gray-600" align="center">
          더 많은 시간을 아껴볼까요?
        </Text>
        <View style={styles.addCard}>
          <View style={styles.addIcons}>
            {icons.map((app) => (
              <AppIcon key={app.id} app={app} size={36} />
            ))}
          </View>
          <SmallButton
            label="관리 앱 더 추가하기"
            onPress={() => {
              track("button_click", { button_name: "add_app" });
              router.push("/apps");
            }}
          />
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  container: { paddingBottom: tokens.spacing["bottom-margin"] },
  hero: {
    borderBottomLeftRadius: tokens.radius[24],
    borderBottomRightRadius: tokens.radius[24],
    overflow: "hidden",
  },
  date: {
    height: 52,
    justifyContent: "center",
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  today: {
    position: "absolute",
    top: 200,
    left: tokens.spacing["side-margin"],
    right: tokens.spacing["side-margin"],
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  amount: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[2] },
  comparison: { flexDirection: "row", marginTop: tokens.spacing[4] },
  chip: {
    height: 32,
    justifyContent: "center",
    paddingHorizontal: tokens.spacing[8],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.palette["black-alpha-100"],
  },
  timeline: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 172,
    gap: tokens.spacing[4],
    paddingTop: 14,
    paddingHorizontal: tokens.spacing[28],
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["common-white"]}00 0%, ${tokens.palette["common-white"]} 100%)`,
  },
  // 첫 점 가운데에서 마지막 점 가운데까지 잇는다 (행 높이 44, 간격 4)
  line: {
    position: "absolute",
    top: 36,
    height: 96,
    left: tokens.spacing[28] + tokens.spacing[8] + 7,
    width: 2,
    backgroundColor: tokens.palette["primary-alpha-200"],
  },
  projection: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[4],
    paddingHorizontal: tokens.spacing[8],
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  dotCore: {
    width: 6,
    height: 6,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["primary-300"],
  },
  apps: {
    gap: tokens.spacing[12],
    marginTop: tokens.spacing[32],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  appsHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  more: { flexDirection: "row", alignItems: "center" },
  appList: {
    gap: tokens.spacing[16],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["white-alpha-800"],
  },
  appRow: { height: 44, flexDirection: "row", alignItems: "center", gap: tokens.spacing[16] },
  idle: { position: "absolute", top: 200, left: 0, right: 0 },
  noAccess: {
    position: "absolute",
    top: 200,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: tokens.spacing[12],
  },
  praise: { marginTop: tokens.spacing[12] },
  addCard: {
    alignItems: "center",
    gap: tokens.spacing[24],
    paddingTop: tokens.spacing[32],
    paddingHorizontal: tokens.spacing[28],
    paddingBottom: tokens.spacing[28],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["black-alpha-50"],
  },
  addIcons: { flexDirection: "row", gap: tokens.spacing[12] },
});
