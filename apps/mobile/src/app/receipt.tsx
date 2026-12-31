import { costOf, tokens } from "@team2/shared";
import { Icon } from "@team2/ui";
import { router } from "expo-router";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { Image, Linking, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { NavIconButton } from "@/components/DetailNav";
import { Dialog } from "@/components/Dialog";
import { PressableScale } from "@/components/PressableScale";
import { Toast, useToast } from "@/components/Toast";
import { RECEIPT_WIDTH, type ReceiptData, ReceiptPaper } from "@/features/receipt/ReceiptPaper";
import { saveReceipt } from "@/features/receipt/saveReceipt";
import { useTodayUsage } from "@/features/screen-time/useTodayUsage";
import { useSettings } from "@/features/settings/SettingsProvider";

const printer = require("../../assets/images/receipt/printer.webp");

// 시안(360x800): 종이는 위에서 100, 프린터는 아래에서 100. 종이 아래 끝은 프린터 가운데(39)에서 잘린다
const PAPER_TOP = 100;
const PRINTER_BOTTOM = 100;
const PRINTER_HEIGHT = 73;
const PRINTER_OVERLAP = 39;
const NAV_HEIGHT = 48;
const PRINT_MS = 1000;
const PRINT_EASE = Easing.bezier(0.695, -0.288, 0, 1.282);

/** 오늘의 영수증. 홈 영수증 카드를 펼치면 프린터에서 영수증이 올라온다 */
export default function ReceiptScreen() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const { hourlyWage } = useSettings();
  const { total, used, yesterdayMinutes, ready } = useTodayUsage();
  const toast = useToast();
  // 연 시각이 발행 시각이다. 보는 동안 바뀌지 않는다
  const [issuedAt] = useState(() => new Date());
  const [saving, setSaving] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const still = useRef<ComponentRef<typeof View>>(null);

  const receipt: ReceiptData = {
    total,
    used,
    diff: yesterdayMinutes === null ? null : total.cost - costOf(yesterdayMinutes, hourlyWage),
    issuedAt,
  };

  const paperTop = Math.max(PAPER_TOP, insets.top + NAV_HEIGHT + tokens.spacing[8]);
  const slot = height - PRINTER_BOTTOM - PRINTER_HEIGHT + PRINTER_OVERLAP;
  const offset = useSharedValue(reduceMotion ? 0 : slot - paperTop);
  useEffect(() => {
    // 사용 시간을 읽기 전에 올라오면 빈 영수증이 보인다
    if (ready) offset.value = withTiming(0, { duration: PRINT_MS, easing: PRINT_EASE });
  }, [ready, offset]);
  const printed = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/dashboard");
  };

  const save = async () => {
    if (saving || !ready) return;
    setSaving(true);
    const result = await saveReceipt(still);
    setSaving(false);
    if (result === "saved") toast.show({ icon: "check-circle", text: "영수증을 저장했어요" });
    else if (result === "blocked") setBlocked(true);
    else if (result === "unsupported")
      toast.show({ icon: "alert", text: "이 기기에서는 이미지 저장을 지원하지 않아요" });
    else if (result === "failed") toast.show({ icon: "alert", text: "영수증을 저장하지 못했어요" });
  };

  return (
    <View style={styles.root}>
      {/* 저장할 이미지. 화면의 영수증은 스크롤에 잘려 있어 전체를 따로 그리고, 아래 불투명한 화면으로 덮는다 */}
      {ready ? (
        <View
          style={styles.stillWrap}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <View ref={still} collapsable={false} style={styles.still}>
            <ReceiptPaper receipt={receipt} still />
          </View>
        </View>
      ) : null}

      <View style={[StyleSheet.absoluteFill, styles.screen]}>
        <View style={{ height: slot }}>
          <ScrollView
            contentContainerStyle={{ paddingTop: paperTop, alignItems: "center" }}
            showsVerticalScrollIndicator={false}
          >
            {ready ? (
              <Animated.View style={printed}>
                <ReceiptPaper receipt={receipt} />
              </Animated.View>
            ) : null}
          </ScrollView>
        </View>
        <Image source={printer} style={styles.printer} resizeMode="stretch" />

        <View style={[styles.nav, { top: insets.top }]} pointerEvents="box-none">
          <NavIconButton onPress={save} accessibilityLabel="영수증 저장">
            <Icon name="download" color="gray-500" />
          </NavIconButton>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="영수증 접기"
          onPress={close}
          style={[styles.close, { bottom: Math.max(tokens.spacing[20], insets.bottom) }]}
        >
          <Icon name="reduction" />
        </PressableScale>
      </View>

      <Dialog
        visible={blocked}
        onDismiss={() => setBlocked(false)}
        title="사진 권한이 필요해요"
        description="영수증을 저장하려면 사진 권한을 허용해 주세요"
        actions={
          <>
            <ActionButton label="닫기" type="alpha" flex onPress={() => setBlocked(false)} />
            <ActionButton
              label="설정으로 이동"
              flex
              onPress={() => {
                setBlocked(false);
                Linking.openSettings();
              }}
            />
          </>
        }
      />
      <Toast message={toast.message} />
    </View>
  );
}

// 흰 바탕 + black-alpha-200. 저장할 이미지도 같은 바탕을 쓴다
const backdrop = {
  backgroundColor: tokens.palette["common-white"],
  experimental_backgroundImage: `linear-gradient(${tokens.palette["black-alpha-200"]}, ${tokens.palette["black-alpha-200"]})`,
};

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden", backgroundColor: tokens.palette["common-white"] },
  stillWrap: { position: "absolute", top: 0, left: 0 },
  still: {
    width: RECEIPT_WIDTH + tokens.spacing[32] * 2,
    padding: tokens.spacing[32],
    ...backdrop,
  },
  screen: backdrop,
  printer: {
    width: "100%",
    maxWidth: 360,
    height: PRINTER_HEIGHT,
    alignSelf: "center",
    marginTop: -PRINTER_OVERLAP,
  },
  nav: { position: "absolute", right: tokens.spacing[6], height: NAV_HEIGHT },
  close: {
    position: "absolute",
    right: tokens.spacing[20],
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["black-alpha-700"],
  },
});
