import { costOf, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router, useLocalSearchParams, usePathname } from "expo-router";
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
  singing: "/mission/singing",
  cat: "/mission/cat",
  pop: "/mission/pop",
  tree: "/mission/tree",
} as const satisfies Record<MissionType, string>;

type MissionOptions = {
  /** 미리 해보기(3.1.4)는 결과를 기록하지 않는다 */
  preview?: boolean;
  /** 알림을 보낸 앱. 완료 버튼 "{앱} 그만하기"에 쓴다 */
  app?: string;
  /** 알림으로 들어오면 미션이 시작 화면 자리를 대신한다 */
  replace?: boolean;
};

const missionParams = ({ preview, app }: MissionOptions) => ({
  ...(preview ? { preview: "1" } : {}),
  ...(app ? { app } : {}),
});

/** 미션을 닫는다. 꺼져 있던 앱을 알림으로 켜면 미션이 첫 화면이라 홈으로 보낸다 */
export function leaveMission() {
  if (router.canGoBack()) router.back();
  else router.replace("/dashboard");
}

/** 미션 화면을 연다 */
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

type MissionStage = {
  /** 시작 시트에서 "시작하기"를 눌렀는지. 그 전에는 미션이 시트 아래에 멈춰 있다 */
  started: boolean;
  /** 미션을 마쳤는지 (완료 영역이 올라와 있다) */
  done: boolean;
  /** 미션을 마쳤을 때 부른다. 완료 영역(멘트 + "{앱} 그만하기")이 올라온다 */
  complete: () => void;
  /** 상단 내비게이션 높이. 미션은 화면 전체를 채우고, 진행 막대·점수만 이 아래에 둔다 */
  navHeight: number;
};

const MissionStageContext = createContext<MissionStage | null>(null);

export function useMissionStage(): MissionStage {
  const stage = use(MissionStageContext);
  if (!stage) throw new Error("useMissionStage는 MissionShell 안에서만 쓸 수 있다");
  return stage;
}

/** 시안 nav-bar: 52 + 아래 여백 16, 위는 상태 표시줄 + 2 */
const NAV_HEIGHT = 68;
/** 완료 영역이 올라오는 거리와 길이 (mission-ui.css .completion) */
const COMPLETION_RISE = 80;
const COMPLETION_MS = 1500;

type MissionShellProps = {
  /** 미션 본문. 화면 전체를 채우고, 시작 시트가 그 위에 겹쳐 뜬다 */
  children: ReactNode;
};

function useMissionType(): MissionType {
  const type = usePathname().split("/").pop();
  return type && type in missions ? (type as MissionType) : "singing";
}

/**
 * 미션 진행 화면 공통 틀 (핸드오프 mission-ui.css, Figma 327:782 header · 327:785 cta-btn).
 * 미션이 화면 전체를 채우고, 위에 오늘의 낭비 + 닫기, 마치면 아래에 완료 영역이 겹쳐 뜬다.
 * 시작 전에는 2.3.1 시작 시트가 미션 위에 겹친다.
 * 닫기(X)·뒤로가기는 계속 사용, "{앱} 그만하기"는 멈추기로 기록한다. 미리 해보기는 기록하지 않는다.
 */
export function MissionShell({ children }: MissionShellProps) {
  const preview = useIsPreview();
  const type = useMissionType();
  const appId = useMissionApp();
  const usage = useTodayUsage();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { apps, hourlyWage, recordMission, enabledMissions } = useSettings();
  const [started, setStarted] = useState(preview);
  const [done, setDone] = useState(false);
  // iOS는 앱 이름을 읽을 수 없다
  const appName = (appId && apps[appId]?.name) || "앱";
  const navHeight = NAV_HEIGHT + insets.top;

  // 닫히는 동안 한 번 더 누르면 기록과 뒤로가기가 두 번 되므로 처음 한 번만 받는다
  const left = useRef(false);
  const leave = useCallback(
    (stopped: boolean) => {
      if (left.current) return;
      left.current = true;
      // 그만하기는 미션을 끝낸 뒤에만 나온다. 끝내기 전에 닫으면 미션을 마치지 않은 것으로 남긴다
      if (!preview) recordMission(type, { completed: done, stopped });
      leaveMission();
    },
    [preview, recordMission, type, done],
  );

  // Android 뒤로가기도 닫기(X)와 같게 "계속 사용"으로 기록한다. iOS는 쓸어 닫기를 막아 두었다
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      leave(false);
      return true;
    });
    return () => subscription.remove();
  }, [leave]);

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
    if (next) openMission(next, { app: appId, replace: true });
  };

  const rise = useSharedValue(0);
  useEffect(() => {
    if (!done) return;
    rise.value = withTiming(1, {
      duration: reduceMotion ? 250 : COMPLETION_MS,
      easing: MISSION_EASE,
    });
  }, [done, rise, reduceMotion]);
  const completionStyle = useAnimatedStyle(() => ({
    opacity: rise.value,
    transform: [{ translateY: reduceMotion ? 0 : (1 - rise.value) * COMPLETION_RISE }],
  }));

  const complete = useCallback(() => setDone(true), []);
  const stage: MissionStage = { started, done, complete, navHeight };

  return (
    <View style={styles.root}>
      <MissionStageContext value={stage}>
        <View style={StyleSheet.absoluteFill}>{children}</View>
      </MissionStageContext>

      <View
        pointerEvents="box-none"
        style={[styles.nav, { minHeight: navHeight, paddingTop: insets.top + 2 }]}
      >
        <View style={styles.waste} pointerEvents="none">
          <Text variant="sub3_m_18" color="gray-50">
            오늘의 낭비
          </Text>
          <Text variant="body1_m_16" color="red-500">
            {formatWon(costOf(usage.total, hourlyWage), { signed: true })}
          </Text>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="미션 닫기"
          onPress={() => leave(false)}
          scale={0.88}
          style={styles.close}
        >
          <Icon name="x" color="gray-300" />
        </PressableScale>
      </View>

      {done ? (
        <Animated.View
          style={[
            styles.completion,
            { paddingBottom: Math.max(tokens.spacing[32], insets.bottom) },
            completionStyle,
          ]}
        >
          <View style={styles.completionText}>
            <Text variant="body2_r_16" color="gray-200" align="center">
              계속 시간 낭비하러 가시겠어요?
            </Text>
          </View>
          <PressableScale
            accessibilityRole="button"
            onPress={() => leave(true)}
            scale={0.97}
            style={styles.finish}
          >
            <Text variant="body1_m_16" color="gray-800">
              {`${appName} 그만하기`}
            </Text>
          </PressableScale>
        </Animated.View>
      ) : null}

      {/* 2.3 미션 시작 시트 */}
      <BottomSheet
        visible={!started}
        onClose={() => leave(false)}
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
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  nav: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingLeft: tokens.spacing["side-margin"],
    paddingRight: tokens.spacing[8],
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["gray-700"]} 0%, ${tokens.palette["gray-1000"]}00 100%)`,
  },
  waste: { flex: 1, flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
  close: {
    width: 48,
    height: 48,
    borderRadius: tokens.radius[16],
    alignItems: "center",
    justifyContent: "center",
  },
  completion: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: tokens.spacing[32],
    paddingHorizontal: tokens.spacing["side-margin"],
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["gray-1000"]}00 0%, ${tokens.palette["gray-700"]} 100%)`,
  },
  completionText: { marginBottom: tokens.spacing[12] },
  finish: {
    height: 52,
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["white-alpha-1000"],
  },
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
