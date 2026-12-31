import { costOf, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BackHandler, Platform, Pressable, StyleSheet, View } from "react-native";
import { Easing } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { PressableScale } from "@/components/PressableScale";
import { missionInfo, type SheetName, track, trackScreen } from "@/features/analytics/analytics";
import { CameraDialog } from "@/features/mission/CameraDialog";
import { ensureCamera } from "@/features/mission/cameraPermission";
import { MissionErrorBoundary } from "@/features/mission/MissionErrorBoundary";
import { type MissionType, missions, missionTypes } from "@/features/mock/data";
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
  v: "/mission/v",
  rest: "/mission/rest",
} as const satisfies Record<MissionType, string>;

type MissionOptions = {
  /** 체험하기(2.1.2)는 결과를 기록하지 않는다 */
  preview?: boolean;
  /** 알림을 보낸 앱. 종료 시트의 금액과 "{앱} 그만하기"에 쓴다 */
  app?: string;
  /** 알림으로 들어오면 미션이 시작 화면 자리를 대신한다 */
  replace?: boolean;
};

const missionParams = ({ preview, app }: MissionOptions) => ({
  ...(preview ? { preview: "1" } : {}),
  ...(app ? { app } : {}),
});

/** 미션 화면을 연다 */
export function openMission(type: MissionType, options: MissionOptions = {}) {
  const href = { pathname: routes[type], params: missionParams(options) };
  if (options.replace) router.replace(href);
  else router.push(href);
}

/** 2.1.3 전체 미션 중 하나를 고른다. 직전에 한(또는 지금 보고 있는) 미션은 뺀다 */
export function pickMission(...except: (MissionType | undefined)[]): MissionType {
  const pool = missionTypes.filter((type) => !except.includes(type));
  return pool[Math.floor(Math.random() * pool.length)] ?? "singing";
}

/**
 * 쓰던 앱으로 돌아간다 (2.2.4). Android는 pauz를 뒤로 보내면 알림을 받기 전 앱이 다시 나온다.
 * iOS는 다른 앱을 앞으로 가져올 수 없어 pauz 홈에 머문다.
 */
function returnToApp() {
  router.dismissTo("/dashboard");
  if (Platform.OS === "android") BackHandler.exitApp();
}

type MissionStage = {
  /** 미션을 마쳤는지. 마친 뒤에는 입력을 받지 않는다 */
  done: boolean;
  /** 미션을 마쳤을 때 부른다. 종료 시트가 올라온다 */
  complete: () => void;
  /** 이 기기에서 미션을 할 수 없을 때 부른다 (카메라 없음 등). 다른 미션으로 바꾸고, 체험하기면 실패를 알린다 */
  unavailable: () => void;
  /** 상단 바 높이. 미션은 화면 전체를 채우고, 진행 막대·점수만 이 아래에 둔다 */
  navHeight: number;
};

const MissionStageContext = createContext<MissionStage | null>(null);

export function useMissionStage(): MissionStage {
  const stage = use(MissionStageContext);
  if (!stage) throw new Error("useMissionStage는 MissionShell 안에서만 쓸 수 있다");
  return stage;
}

const NAV_HEIGHT = 52;
/** 마지막 장면을 잠깐 보여 준 뒤 종료 시트를 올린다 */
const END_DELAY_MS = 800;

type MissionShellProps = {
  type: MissionType;
  /** 미션 본문. 화면 전체를 채운다. 시작하기를 누르기 전에는 만들지 않는다 */
  children: ReactNode;
};

/**
 * 미션 진행 화면 공통 틀: 상단 바 + 시작 안내 시트(2.2.1) + 미션 + 종료 시트(2.3.1).
 * 닫기(X)·뒤로가기·"계속 사용하기"는 쓰던 앱으로 돌아가고, "{앱} 그만하기"는 pauz 홈으로 간다.
 * 체험하기(preview)는 시작 시트가 없고, 끝나면 다시하기·확인만 묻는다. 결과는 기록하지 않는다.
 */
export function MissionShell({ type, children }: MissionShellProps) {
  const params = useLocalSearchParams<{ app?: string; preview?: string }>();
  const preview = params.preview === "1";
  const appId = params.app;
  // 미션 중에 다른 알림을 누르면 새 미션이 위에 쌓인다. 가려진 미션은 시트를 띄우거나 화면을 옮기지 않는다
  const focused = useIsFocused();
  const usage = useTodayUsage();
  const insets = useSafeAreaInsets();
  const { apps, limits, hourlyWage, recordMission, setLastMission } = useSettings();
  const [started, setStarted] = useState(preview);
  const [done, setDone] = useState(false);
  const [ending, setEnding] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [cameraBlocked, setCameraBlocked] = useState(false);
  // iOS는 앱 이름을 읽을 수 없다
  const appName = (appId && apps[appId]?.name) || "앱";
  const navHeight = NAV_HEIGHT + insets.top;

  const appCost = (appId ? usage.byApp[appId]?.cost : undefined) ?? usage.total.cost;
  const interval = (appId ? limits[appId]?.intervalMinutes : undefined) ?? 60;
  const nextCost = appCost + costOf(interval, hourlyWage);

  const info = useMemo(() => missionInfo(type, preview), [type, preview]);
  const click = (sheet_name: SheetName, button_name: string) =>
    track("button_click", { sheet_name, button_name, ...info }, "mission_progress");

  // GA에 시작·완료·중단을 한 번씩만 남기기 위한 진행 상태
  const phase = useRef<"intro" | "playing" | "done" | "failed">("intro");
  const trackFailure = () => {
    if (phase.current === "failed") return;
    phase.current = "failed";
    track("app_error", { error_type: "mission_load_failed", ...info }, "mission_progress");
  };

  useEffect(() => {
    if (!started) return;
    if (attempt === 0) trackScreen("mission_progress");
    // 그리다 실패했으면 이 effect보다 먼저 failed가 되어 있다
    if (phase.current === "failed") return;
    phase.current = "playing";
    track("mission_start", info, "mission_progress");
  }, [started, attempt, info]);

  // 닫기·뒤로가기뿐 아니라 다른 화면으로 밀려나 사라질 때도 중단으로 남긴다
  useEffect(
    () => () => {
      if (phase.current === "playing") track("mission_exit", info, "mission_progress");
    },
    [info],
  );

  const shownSheet = !focused
    ? null
    : !started
      ? "mission_intro"
      : ending && !preview
        ? "mission_result"
        : failed
          ? "mission_load_error"
          : null;
  useEffect(() => {
    if (!shownSheet) return;
    track("bottom_sheet_view", { sheet_name: shownSheet, ...info }, "mission_progress");
  }, [shownSheet, info]);

  // 닫히는 동안 한 번 더 누르면 기록과 뒤로가기가 두 번 되므로 처음 한 번만 받는다
  const left = useRef(false);
  const leave = useCallback(
    (stopped: boolean) => {
      if (left.current) return;
      left.current = true;
      if (preview) {
        if (router.canGoBack()) router.back();
        else router.replace("/missions");
        return;
      }
      // 그만하기는 미션을 끝낸 뒤에만 나온다. 끝내기 전에 닫으면 미션을 마치지 않은 것으로 남긴다
      recordMission(type, { completed: done, stopped });
      if (stopped) router.dismissTo("/dashboard");
      else returnToApp();
    },
    [preview, recordMission, type, done],
  );

  // Android 뒤로가기도 닫기(X)와 같게 다룬다. iOS는 쓸어 닫기를 막아 두었다
  useEffect(() => {
    if (!focused) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      leave(false);
      return true;
    });
    return () => subscription.remove();
  }, [focused, leave]);

  useEffect(() => {
    if (!done || !focused) return;
    const timer = setTimeout(() => setEnding(true), END_DELAY_MS);
    return () => clearTimeout(timer);
  }, [done, focused]);

  const start = async () => {
    click("mission_intro", "start");
    if (type === "v") {
      // 처음 뜬 팝업에서 거부하면 시작 안내에 그대로 머문다
      const camera = await ensureCamera("mission_progress");
      if (camera === "blocked") setCameraBlocked(true);
      if (camera !== "granted") return;
    }
    setLastMission(type);
    setStarted(true);
  };
  const change = () => openMission(pickMission(type), { app: appId, replace: true });
  const unavailable = () => {
    trackFailure();
    if (preview) setFailed(true);
    else change();
  };
  const retry = () => {
    click("mission_load_error", "retry");
    phase.current = "intro";
    setFailed(false);
    setAttempt((n) => n + 1);
  };

  /** 체험을 처음부터 다시 한다. 미션 본문을 새로 만들어 진행 상태를 모두 버린다 */
  const replay = () => {
    phase.current = "intro";
    setEnding(false);
    setDone(false);
    setAttempt((n) => n + 1);
  };

  const complete = useCallback(() => {
    if (phase.current === "playing") {
      phase.current = "done";
      track("mission_complete", info, "mission_progress");
    }
    setDone(true);
  }, [info]);
  const closeSheet = (sheet: SheetName) => {
    click(sheet, "close");
    leave(false);
  };
  const stage: MissionStage = { done, complete, unavailable, navHeight };

  return (
    <View style={styles.root}>
      {started ? (
        <MissionStageContext value={stage}>
          <View style={StyleSheet.absoluteFill}>
            <MissionErrorBoundary
              key={attempt}
              onError={() => {
                trackFailure();
                setFailed(true);
              }}
            >
              {children}
            </MissionErrorBoundary>
          </View>
        </MissionStageContext>
      ) : null}

      <View style={[styles.nav, { height: navHeight, paddingTop: insets.top }]}>
        <View style={styles.waste}>
          <Text variant="sub3_m_18" color="gray-700">
            오늘의 낭비
          </Text>
          <Text variant="body1_m_16" color="red-500">
            {formatWon(usage.total.cost, { signed: true })}
          </Text>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="미션 닫기"
          onPress={() => leave(false)}
          scale={0.88}
          style={styles.close}
        >
          <Icon name="x" color="gray-700" />
        </PressableScale>
      </View>

      {/* 2.2.1 미션 시작 안내 */}
      <BottomSheet
        visible={!started && focused}
        onClose={() => closeSheet("mission_intro")}
        actions={
          <>
            <ActionButton
              label="닫기"
              type="secondary"
              flex
              onPress={() => closeSheet("mission_intro")}
            />
            <ActionButton label="시작하기" flex onPress={start} />
          </>
        }
      >
        <View style={styles.startBody}>
          <View style={styles.startTitle}>
            <Text variant="sub3_m_18" color="gray-700">
              {missions[type].title}
            </Text>
            <Text variant="body2_r_14" color="gray-500">
              {missions[type].summary}
            </Text>
          </View>
          <View style={styles.steps}>
            {missions[type].steps.map((step) => (
              <Text key={step} variant="body2_r_14" color="gray-600">
                {step}
              </Text>
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              click("mission_intro", "change_mission");
              change();
            }}
            style={styles.change}
          >
            <Text variant="body1_m_14" color="gray-500" align="center">
              미션 바꾸기
            </Text>
          </Pressable>
          <CameraDialog
            visible={cameraBlocked}
            onClose={() => setCameraBlocked(false)}
            screen="mission_progress"
            mission={info}
          />
        </View>
      </BottomSheet>

      {/* 2.3.1 미션 종료 및 앱 사용 선택 */}
      <BottomSheet
        visible={ending && focused && !preview}
        onClose={() => closeSheet("mission_result")}
        stacked
        actions={
          <>
            <ActionButton
              label={`${appName} 그만하기`}
              onPress={() => {
                click("mission_result", "stop");
                leave(true);
              }}
            />
            <ActionButton
              label="계속 사용하기"
              type="secondary"
              onPress={() => {
                click("mission_result", "continue");
                leave(false);
              }}
            />
          </>
        }
      >
        <View style={styles.endBody}>
          <Text variant="title2_b_24" color="red-600" align="center">
            {formatWon(appCost, { signed: true })}
          </Text>
          <Text variant="body1_m_16" color="gray-600" align="center">
            {`다음 알림이 울릴 때는\n총 ${formatWon(nextCost)}을 낭비하게 돼요.`}
          </Text>
        </View>
      </BottomSheet>

      {/* 2.1.2 체험 종료 */}
      <BottomSheet
        visible={ending && focused && preview}
        onClose={() => leave(false)}
        actions={
          <>
            <ActionButton label="다시하기" type="alpha" flex onPress={replay} />
            <ActionButton label="확인" flex onPress={() => leave(false)} />
          </>
        }
      >
        <View style={styles.previewEnd}>
          <Text variant="sub3_m_18" color="gray-700">
            미션 체험을 마쳤어요
          </Text>
          <Text variant="body2_r_14" color="gray-500">
            앱 사용 중 다양한 미션을 만나보세요
          </Text>
        </View>
      </BottomSheet>

      {/* 2.2.3 미션 불러오기 실패 */}
      <BottomSheet
        visible={failed && focused}
        onClose={() => closeSheet("mission_load_error")}
        actions={
          <>
            <ActionButton
              label="닫기"
              type="alpha"
              flex
              onPress={() => closeSheet("mission_load_error")}
            />
            <ActionButton
              label="다시 시도"
              icon={<Icon name="arrows" size={20} color="primary-50" />}
              flex
              onPress={retry}
            />
          </>
        }
      >
        <View style={styles.failBody}>
          <Icon name="alert-solid" size={36} color="gray-300" />
          <Text variant="sub3_m_18" color="gray-400" align="center">
            미션을 불러오지 못했어요
          </Text>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  nav: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: tokens.spacing["side-margin"],
    paddingRight: tokens.spacing[8],
    backgroundColor: tokens.palette["white-alpha-800"],
  },
  waste: { flex: 1, flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  startBody: {
    gap: tokens.spacing[16],
    paddingTop: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[20],
  },
  startTitle: { gap: tokens.spacing[4] },
  steps: {
    gap: tokens.spacing[16],
    paddingVertical: tokens.spacing[20],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-100"],
  },
  change: { paddingTop: tokens.spacing[8], paddingBottom: tokens.spacing[4] },
  previewEnd: {
    gap: tokens.spacing[4],
    paddingVertical: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[20],
  },
  endBody: { gap: tokens.spacing[8], padding: tokens.spacing[20] },
  failBody: {
    alignItems: "center",
    gap: tokens.spacing[12],
    paddingTop: tokens.spacing[32],
    paddingHorizontal: tokens.spacing[20],
    paddingBottom: tokens.spacing[24],
  },
});
