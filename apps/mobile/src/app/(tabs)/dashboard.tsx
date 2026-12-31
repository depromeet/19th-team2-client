import { costOf, formatDuration, formatNumber, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SmallButton } from "@/components/ActionButton";
import { AppIcon } from "@/components/AppIcon";
import { AppName } from "@/components/AppName";
import { enterStagger, fadeIn } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { Toast, useToast } from "@/components/Toast";
import { track } from "@/features/analytics/analytics";
import { sortApps } from "@/features/app-limit/sortApps";
import { comparisonText } from "@/features/receipt/receipt";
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
  const insets = useSafeAreaInsets();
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

  const used = usage.total.minutes > 0;
  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.nav}>
        <Text variant="body1_m_16" color="gray-600">
          {allowed !== false && (used || !usage.ready) ? "오늘의 낭비" : todayLabel()}
        </Text>
      </View>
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
        ) : used ? (
          <Report usage={usage} />
        ) : usage.ready ? (
          <NoUsage />
        ) : null}
      </ScrollView>
      <Toast message={toast.message} />
    </View>
  );
}

const receiptCard = require("../../../assets/images/home/receipt-card.webp");
const clockImage = require("../../../assets/images/home/clock.png");

function Report({ usage }: { usage: ReturnType<typeof useTodayUsage> }) {
  const { minutes, cost } = usage.total;
  const { hourlyWage } = useSettings();
  const shownCost = useCountUp(cost);
  // 어제 기록이 없으면 비교 문구를 보여 주지 않는다 (1.1.4)
  const comparison = comparisonText(
    usage.yesterdayMinutes === null ? null : cost - costOf(usage.yesterdayMinutes, hourlyWage),
  );

  return (
    <>
      <View style={styles.today}>
        <Animated.View entering={enterStagger(0)} style={styles.amountRow}>
          <View style={styles.flex}>
            <View style={styles.amount} accessible accessibilityLabel={`오늘 ${formatWon(cost)}`}>
              <Text variant="head3_b_32" color="gray-900">
                {`-${formatNumber(shownCost)}`}
              </Text>
              <Text variant="title1_b_28" color="gray-900">
                원
              </Text>
            </View>
            {comparison ? (
              <Text variant="body1_m_16" color="gray-400">
                {comparison}
              </Text>
            ) : null}
          </View>
          <View style={styles.chip}>
            <Text variant="body3_r_14" color="gray-600">
              {formatDuration(minutes)}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={enterStagger(1)} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text variant="sub3_m_18" color="gray-600">
              오늘의 영수증
            </Text>
          </View>
          <View style={styles.preview}>
            <Image source={receiptCard} style={styles.previewImage} />
            <View style={styles.previewFade} />
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="오늘의 영수증 펼치기"
              hitSlop={8}
              onPress={() => router.push("/receipt")}
              style={styles.expand}
            >
              <Icon name="expand" />
            </PressableScale>
          </View>
          <Timeline cost={cost} />
        </Animated.View>
      </View>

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

// 시안 모션: 선이 1초 동안 그려지고, 점은 0.8초부터 0.2초 간격으로 나타난다
const LINE_MS = 1000;
const LINE_EASE = Easing.bezier(0.61, 0, 0.31, 1);
const DOT_DELAY_MS = 800;
const DOT_STEP_MS = 200;
const LINE_HEIGHT = 136;

/** 1.1.3 오늘처럼 쓰면 앞으로 낭비할 금액 */
function Timeline({ cost }: { cost: number }) {
  const reduceMotion = useReducedMotion();
  const drawn = useSharedValue(reduceMotion ? LINE_HEIGHT : 0);
  useEffect(() => {
    drawn.value = withTiming(LINE_HEIGHT, { duration: LINE_MS, easing: LINE_EASE });
  }, [drawn]);
  const line = useAnimatedStyle(() => ({ height: drawn.value }));

  return (
    <View style={styles.timeline}>
      <Animated.View style={[styles.lineClip, line]}>
        <View style={styles.line} />
      </Animated.View>
      {PROJECTIONS.map(({ label, days, dot }, i) => (
        <View key={label} style={styles.projection}>
          <Animated.View
            entering={fadeIn(DOT_DELAY_MS + i * DOT_STEP_MS)}
            style={[styles.dot, { backgroundColor: tokens.palette[dot] }]}
          >
            <View style={styles.dotCore} />
          </Animated.View>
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
    </View>
  );
}

/** 사용 시간 접근 권한이 없을 때. 금액 대신 권한을 켜는 길을 보여 준다 */
function NoAccess() {
  return (
    <Animated.View entering={enterStagger(0)} style={[styles.today, styles.idleCard]}>
      <View style={styles.noAccess}>
        <Text variant="sub2_m_20" color="gray-800" align="center">
          사용 시간을 볼 수 없어요
        </Text>
        <Text variant="body2_r_14" color="gray-500" align="center">
          {"스크린타임 권한을 허용하면\n쓴 시간을 금액으로 보여드려요"}
        </Text>
        <SmallButton
          label="권한 허용하기"
          onPress={() => {
            requestAccess().catch(() => {});
          }}
        />
      </View>
    </Animated.View>
  );
}

/** 1.1.6 앱 사용량 없음 */
function NoUsage() {
  const { registeredApps, limits } = useSettings();
  const icons = sortApps(registeredApps, limits, {}).slice(0, EMPTY_ICONS);
  return (
    <>
      <Animated.View entering={enterStagger(0)} style={[styles.today, styles.idleCard]}>
        <View style={styles.idleText}>
          <Text variant="body1_m_16" color="gray-400" align="center">
            앱을 사용하지 않은 지 벌써
          </Text>
          <Text variant="head3_b_32" color="gray-900" align="center">
            {idleLabel()}
          </Text>
        </View>
        <View style={styles.praise}>
          <Image source={clockImage} style={styles.clock} />
          <Text variant="body1_m_16" color="gray-600" align="center">
            {"잘하고 있어요\n이대로 계속 시간을 아껴봐요"}
          </Text>
        </View>
      </Animated.View>
      <Animated.View entering={enterStagger(1)} style={styles.apps}>
        <View style={styles.addHeader}>
          <Text variant="sub3_m_18" color="gray-600">
            더 많은 시간을 아껴볼까요?
          </Text>
        </View>
        <View style={styles.addCard}>
          <View style={styles.addIcons}>
            {icons.map((app) => (
              <AppIcon key={app.id} app={app} size={36} />
            ))}
          </View>
          <PressableScale
            accessibilityRole="button"
            onPress={() => {
              track("button_click", { button_name: "add_app" });
              router.push("/apps");
            }}
            style={styles.addButton}
          >
            <Text variant="body2_r_14" color="gray-600">
              관리 앱 더 추가하기
            </Text>
            <Icon name="plus" size={16} color="gray-600" />
          </PressableScale>
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  container: {
    gap: tokens.spacing["section-gap"],
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingBottom: tokens.spacing["bottom-margin"],
  },
  nav: {
    height: 52,
    justifyContent: "center",
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  today: { gap: tokens.spacing[24], marginTop: 14 },
  amountRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens.spacing[12],
    paddingLeft: tokens.spacing[4],
  },
  amount: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[2] },
  chip: {
    paddingVertical: tokens.spacing[6],
    paddingHorizontal: tokens.spacing[8],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.palette["black-alpha-100"],
  },
  card: {
    gap: tokens.spacing[6],
    padding: tokens.spacing[8],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["common-white"],
  },
  cardHeader: { paddingVertical: tokens.spacing[10], paddingHorizontal: tokens.spacing[12] },
  preview: {
    height: 196,
    alignItems: "center",
    borderRadius: tokens.radius[16],
    overflow: "hidden",
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["primary-50"]} 0%, ${tokens.palette["common-white"]} 100%)`,
  },
  previewImage: { width: 291, height: 196 },
  previewFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 68,
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["gray-50"]}00 0%, ${tokens.palette["gray-50"]} 100%)`,
  },
  expand: {
    position: "absolute",
    right: tokens.spacing[12],
    bottom: tokens.spacing[12],
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["black-alpha-700"],
  },
  timeline: {
    gap: tokens.spacing[4],
    paddingVertical: tokens.spacing[6],
    paddingHorizontal: tokens.spacing[10],
  },
  lineClip: {
    position: "absolute",
    top: tokens.spacing[6],
    left: tokens.spacing[10] + tokens.spacing[8] + 7,
    width: 2,
    overflow: "hidden",
  },
  line: {
    width: 2,
    height: LINE_HEIGHT,
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["primary-alpha-500"].slice(0, 7)}00 0%, ${tokens.palette["primary-alpha-500"]} 78.8%, ${tokens.palette["primary-alpha-500"].slice(0, 7)}00 91.8%)`,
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
  apps: { gap: tokens.spacing[8] },
  appsHeader: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  more: { flexDirection: "row", alignItems: "center" },
  appList: {
    gap: tokens.spacing[16],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["common-white"],
  },
  appRow: { height: 44, flexDirection: "row", alignItems: "center", gap: tokens.spacing[16] },
  noAccess: {
    alignItems: "center",
    gap: tokens.spacing[12],
    paddingVertical: tokens.spacing[28],
  },
  idleCard: {
    gap: tokens.spacing[12],
    padding: tokens.spacing[8],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["common-white"],
  },
  idleText: {
    gap: tokens.spacing[4],
    paddingTop: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[10],
  },
  praise: {
    alignItems: "center",
    gap: tokens.spacing[8],
    paddingTop: tokens.spacing[16],
    paddingBottom: tokens.spacing[28],
    borderRadius: tokens.radius[16],
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["gray-50"]} 0%, ${tokens.palette["primary-50"]} 100%)`,
  },
  clock: { width: 64, height: 64 },
  addHeader: { height: 40, justifyContent: "center", paddingLeft: tokens.spacing[4] },
  addCard: {
    alignItems: "center",
    gap: tokens.spacing[24],
    paddingTop: tokens.spacing[32],
    paddingHorizontal: tokens.spacing[28],
    paddingBottom: tokens.spacing[24],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["gray-100"],
  },
  addIcons: { flexDirection: "row", gap: tokens.spacing[12] },
  addButton: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing[8],
    paddingHorizontal: tokens.spacing[12],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.palette["black-alpha-100"],
  },
});
