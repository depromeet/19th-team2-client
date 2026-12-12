import { costOf, formatWon, tokens } from "@team2/shared";
import { Button, Icon, Text } from "@team2/ui";
import { router, useLocalSearchParams } from "expo-router";
import { type ReactNode, useEffect } from "react";
import { AccessibilityInfo, BackHandler, Text as RNText, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { PressableScale } from "@/components/PressableScale";
import { type MissionType, recommendedApps, usageByPeriod } from "@/features/mock/data";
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

/** 미션 화면을 연다. 미리 해보기(3.1.4)는 결과를 기록하지 않는다 */
export function openMission(type: MissionType, options: { preview?: boolean } = {}) {
  router.push({ pathname: routes[type], params: options.preview ? { preview: "1" } : {} });
}

export function useIsPreview(): boolean {
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  return preview === "1";
}

type MissionShellProps = {
  /** 화면 전체를 채우는 배경 (그라데이션·이미지) */
  background: ReactNode;
  /** 미션을 마쳤는지. 마치면 아래에서 "그만하기" 버튼이 올라온다 */
  complete: boolean;
  /** inverse: 진한 배경 위 흰 글자·흰 버튼, neutral: 밝은 배경 위 어두운 글자·파란 버튼 */
  tone?: "inverse" | "neutral";
  children: ReactNode;
};

/**
 * 미션 진행 화면 공통 틀: 오늘의 낭비 + 닫기, 본문, 마치면 나타나는 "그만하기".
 * 닫기는 계속 사용, "그만하기"는 멈추기로 기록한다 (3.4.2).
 */
export function MissionShell({
  background,
  complete,
  tone = "inverse",
  children,
}: MissionShellProps) {
  const preview = useIsPreview();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { hourlyWage, recordMission } = useSettings();
  const appName = recommendedApps[0]?.name ?? "앱";

  const shown = useSharedValue(0);
  useEffect(() => {
    shown.value = complete
      ? withDelay(100, withTiming(1, { duration: 420, easing: MISSION_EASE }))
      : withTiming(0, { duration: 0 });
    if (complete) {
      AccessibilityInfo.announceForAccessibility(
        `미션을 마쳤어요. ${appName} 그만하기 버튼이 나타났어요.`,
      );
    }
  }, [complete, shown, appName]);
  const footerStyle = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: reduceMotion ? 0 : 12 * (1 - shown.value) }],
  }));

  const leave = (stopped: boolean) => {
    if (!preview) recordMission(stopped);
    router.back();
  };

  // Android 뒤로가기도 닫기(X)와 같게 "계속 사용"으로 기록한다. iOS는 쓸어 닫기를 막아 두었다
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!preview) recordMission(false);
      router.back();
      return true;
    });
    return () => subscription.remove();
  }, [preview, recordMission]);

  return (
    <View style={styles.flex}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {background}
      </View>
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <View style={styles.topBar}>
          <View style={styles.waste}>
            {/* 시안 색 black-alpha-700은 fg 토큰에 없어 겹친 글자로 칠한다 */}
            <Text variant="body1_m_16">
              <RNText style={styles.muted}>오늘의 낭비</RNText>
            </Text>
            <Text variant="title5_b_16" color="fg-warning-primary">
              {formatWon(costOf(usageByPeriod.day, hourlyWage), { signed: true })}
            </Text>
          </View>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="미션 닫기"
            onPress={() => leave(false)}
            scale={0.88}
            style={styles.close}
          >
            <Icon name="x" color="fg-neutral-primary" />
          </PressableScale>
        </View>

        <View style={styles.flex}>{children}</View>

        <Animated.View
          // 시안: 아래 여백 24. 홈 인디케이터가 더 크면 그만큼 띄운다
          style={[
            styles.footer,
            { paddingBottom: Math.max(tokens.spacing[24], insets.bottom) },
            footerStyle,
          ]}
          pointerEvents={complete ? "auto" : "none"}
          accessibilityElementsHidden={!complete}
          importantForAccessibility={complete ? "auto" : "no-hide-descendants"}
        >
          {tone === "inverse" ? (
            // 시안의 overlay 블렌드: 흰 글자가 뒤 배경색을 띤다
            <View style={styles.overlay}>
              <Text variant="body1_m_14" color="fg-inverse-primary" align="center">
                계속 시간 낭비하러 가시겠어요?
              </Text>
            </View>
          ) : (
            <Text variant="body1_m_14" align="center">
              <RNText style={styles.muted}>계속 시간 낭비하러 가시겠어요?</RNText>
            </Text>
          )}
          {tone === "inverse" ? (
            <PressableScale
              accessibilityRole="button"
              onPress={() => leave(true)}
              scale={0.97}
              style={styles.whiteButton}
            >
              <Text variant="title5_b_16" color="fg-neutral-secondary">
                {`${appName} 그만하기`}
              </Text>
            </PressableScale>
          ) : (
            <Button label={`${appName} 그만하기`} onPress={() => leave(true)} />
          )}
        </Animated.View>
      </SafeAreaView>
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
  footer: {
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingTop: tokens.spacing[12],
    gap: tokens.spacing[16],
  },
  muted: { color: tokens.palette["black-alpha-700"] },
  overlay: { mixBlendMode: "overlay" },
  whiteButton: {
    height: 52,
    borderRadius: tokens.radius[16],
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color["bg-surface-primary"],
  },
});
