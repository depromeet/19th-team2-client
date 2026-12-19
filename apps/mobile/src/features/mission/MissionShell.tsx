import { costOf, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router, useLocalSearchParams, usePathname } from "expo-router";
import { type ReactNode, useEffect, useState } from "react";
import { BackHandler, Text as RNText, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { PressableScale } from "@/components/PressableScale";
import { type MissionType, missions } from "@/features/mock/data";
import { useTodayUsage } from "@/features/screen-time/useTodayUsage";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 미션 화면의 등장·퇴장 곡선 (강한 ease-out). 프로토타입의 cubic-bezier(0.23, 1, 0.32, 1) */
export const MISSION_EASE = Easing.bezier(0.23, 1, 0.32, 1);
/** 숨 쉬는 원처럼 계속 오가는 움직임 */
export const MISSION_EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

const routes = {
  rest: "/mission/rest",
  typing: "/mission/typing",
  walk: "/mission/walk",
} as const satisfies Record<MissionType, string>;

type MissionOptions = {
  /** 미리 해보기(3.1.4)는 결과를 기록하지 않는다 */
  preview?: boolean;
  /** 알림을 보낸 앱. 미션 종료 화면의 "이제 {앱}을 그만 볼까요?"에 쓴다 */
  app?: string;
  /** 알림으로 들어오면 미션이 시작 화면 자리를 대신한다 */
  replace?: boolean;
};

const missionParams = ({ preview, app }: MissionOptions) => ({
  ...(preview ? { preview: "1" } : {}),
  ...(app ? { app } : {}),
});

/** 미션 화면을 연다 */
/** 미션을 닫는다. 꺼져 있던 앱을 알림으로 켜면 미션이 첫 화면이라 홈으로 보낸다 */
export function leaveMission() {
  if (router.canGoBack()) router.back();
  else router.replace("/dashboard");
}

export function openMission(type: MissionType, options: MissionOptions = {}) {
  const href = { pathname: routes[type], params: missionParams(options) };
  if (options.replace) router.replace(href);
  else router.push(href);
}

/** 2.1.5 켜 둔 미션 중 하나를 고른다. 2개 이상이면 직전 미션은 빼고 고른다 */
export function pickMission(
  enabled: Record<MissionType, boolean>,
  last?: MissionType,
): MissionType | null {
  const on = (Object.keys(missions) as MissionType[]).filter((t) => enabled[t]);
  const pool = on.length > 1 ? on.filter((t) => t !== last) : on;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}

/** 시작 시트의 "시작하기"가 다 차면 저절로 시작한다 (Figma time-btn=10) */
const AUTO_START_MS = 10_000;

/** 알림을 보낸 앱 id */
export function useMissionApp(): string | undefined {
  const { app } = useLocalSearchParams<{ app?: string }>();
  return app;
}

export function useIsPreview(): boolean {
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  return preview === "1";
}

type MissionShellProps = {
  /** 화면 전체를 채우는 배경 (그라데이션·이미지) */
  background: ReactNode;
  /** 미션을 마쳤는지. 마치면 미션 종료 화면으로 넘어간다 */
  complete: boolean;
  /** 미션 본문. 시작 시트에서 "시작하기"를 누른 뒤에 나타난다 */
  children: ReactNode;
};

function useMissionType(): MissionType {
  const type = usePathname().split("/").pop();
  return type && type in missions ? (type as MissionType) : "rest";
}

/**
 * 미션 진행 화면 공통 틀: 시작 시트(2.3) → 오늘의 낭비 + 닫기, 본문 → 마치면 미션 종료 화면(2.4).
 * 닫기는 계속 사용으로 기록한다 (3.4.2). 미리 해보기는 시작 시트 없이 바로 시작하고 기록하지 않는다.
 */
export function MissionShell({ background, complete, children }: MissionShellProps) {
  const preview = useIsPreview();
  const type = useMissionType();
  const app = useMissionApp();
  const usage = useTodayUsage();
  const reduceMotion = useReducedMotion();
  const { hourlyWage, recordMission, enabledMissions } = useSettings();
  const [started, setStarted] = useState(preview);

  useEffect(() => {
    if (!complete) return;
    const timer = setTimeout(
      () => router.replace({ pathname: "/mission/end", params: missionParams({ preview, app }) }),
      600,
    );
    return () => clearTimeout(timer);
  }, [complete, preview, app]);

  const leave = () => {
    if (!preview) recordMission(false);
    leaveMission();
  };

  // Android 뒤로가기도 닫기(X)와 같게 "계속 사용"으로 기록한다. iOS는 쓸어 닫기를 막아 두었다
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!preview) recordMission(false);
      leaveMission();
      return true;
    });
    return () => subscription.remove();
  }, [preview, recordMission]);

  // 시작하기 버튼이 왼쪽부터 차오르고, 다 차면 저절로 시작한다
  const fill = useSharedValue(0);
  useEffect(() => {
    if (started) return;
    fill.value = withTiming(1, {
      duration: reduceMotion ? 0 : AUTO_START_MS,
      easing: Easing.linear,
    });
    const timer = setTimeout(() => setStarted(true), AUTO_START_MS);
    return () => clearTimeout(timer);
  }, [started, fill, reduceMotion]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  // 다른 미션으로 바꾸기: 켜 둔 미션 중 지금과 다른 것을 고른다
  const others = (Object.keys(missions) as MissionType[]).filter(
    (t) => t !== type && enabledMissions[t],
  );
  const shuffle = () => {
    const next = others[Math.floor(Math.random() * others.length)];
    if (next) openMission(next, { app, replace: true });
  };

  return (
    <View style={styles.flex}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {background}
      </View>
      <SafeAreaView style={styles.flex} edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <View style={styles.waste}>
            {/* 시안 색 black-alpha-700은 fg 토큰에 없어 겹친 글자로 칠한다 */}
            <Text variant="body1_m_16">
              <RNText style={styles.muted}>오늘의 낭비</RNText>
            </Text>
            <Text variant="title5_b_16" color="fg-warning-primary">
              {formatWon(costOf(usage.total, hourlyWage), { signed: true })}
            </Text>
          </View>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="미션 닫기"
            onPress={leave}
            scale={0.88}
            style={styles.close}
          >
            <Icon name="x" color="fg-neutral-primary" />
          </PressableScale>
        </View>

        <View style={styles.flex}>{started ? children : null}</View>
      </SafeAreaView>

      {/* 2.3 미션 시작 시트 */}
      <BottomSheet
        visible={!started}
        onClose={leave}
        title={missions[type].title}
        closeButton
        tone="half-secondary"
        dim="strong"
        actions={
          <>
            {others.length > 0 ? (
              <ActionButton
                type="alpha"
                accessibilityLabel="다른 미션으로 바꾸기"
                icon={<Icon name="arrows" color="gray-50" />}
                onPress={shuffle}
              />
            ) : null}
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="미션 시작하기"
              onPress={() => setStarted(true)}
              style={styles.start}
            >
              <Animated.View style={[styles.startFill, fillStyle]} />
              <Text variant="body1_m_16" color="gray-50">
                시작하기
              </Text>
            </PressableScale>
          </>
        }
      >
        <View style={styles.sheetBody}>
          <Text variant="body2_r_16" color="gray-300">
            {missions[type].summary}
          </Text>
          <View style={styles.steps}>
            {missions[type].steps.map((step) => (
              <Text key={step} variant="body2_r_16" color="gray-300">
                {step}
              </Text>
            ))}
          </View>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: {
    height: 56,
    paddingLeft: tokens.spacing["side-margin"],
    paddingRight: tokens.spacing[8],
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
  },
  waste: { flex: 1, flexDirection: "row", alignItems: "center", gap: tokens.spacing[4] },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  muted: { color: tokens.palette["black-alpha-700"] },
  sheetBody: {
    gap: tokens.spacing[20],
    paddingHorizontal: tokens.spacing[20],
    paddingBottom: tokens.spacing[8],
  },
  steps: {
    gap: tokens.spacing[16],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-800"],
  },
  start: {
    flex: 1,
    height: 52,
    borderRadius: tokens.radius[16],
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["black-alpha-500"],
  },
  startFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: tokens.palette["primary-600"],
  },
});
