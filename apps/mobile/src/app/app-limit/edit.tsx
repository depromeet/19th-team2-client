import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { CheckCircle } from "@/components/CheckCircle";
import { DetailNav } from "@/components/DetailNav";
import { EASE_OUT } from "@/components/motion";
import { AppCard } from "@/features/app-limit/AppCard";
import { sortApps } from "@/features/app-limit/sortApps";
import { useTodayUsage } from "@/features/screen-time/useTodayUsage";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 08 앱 목록 편집: 지울 앱을 골라 한 번에 삭제한다 */
export default function EditAppsScreen() {
  const { registeredApps, limits, removeLimit, hourlyWage } = useSettings();
  const insets = useSafeAreaInsets();
  const usage = useTodayUsage();
  const apps = sortApps(registeredApps, limits, usage.byApp);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const allSelected = apps.length > 0 && selected.size === apps.length;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const remove = () => {
    for (const id of selected) removeLimit(id);
    setConfirming(false);
    router.dismissTo({ pathname: "/apps", params: { deleted: String(selected.size) } });
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav
        right={
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            hitSlop={8}
            style={styles.done}
          >
            <Text variant="sub3_m_18" color="gray-50">
              완료
            </Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={[styles.container, selected.size > 0 && styles.withCta]}>
        <View style={styles.heading}>
          <Text variant="title2_b_24" color="common-white">
            삭제할 앱을 골라주세요
          </Text>
          <Text variant="body2_r_16" color="gray-300">
            {"정렬은 "}
            <Text variant="body1_m_16" color="gray-100">
              알림 켜짐 → 사용 시간
            </Text>
            {" 순으로 자동으로 맞춰져요."}
          </Text>
        </View>
        <View style={styles.list}>
          <View style={styles.listHeader}>
            <Text variant="body2_r_16" color="gray-200">
              {selected.size > 0 ? `${selected.size}개 선택됨` : `등록된 앱 ${apps.length}`}
            </Text>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() =>
                setSelected(allSelected ? new Set() : new Set(apps.map((app) => app.id)))
              }
            >
              <Text variant="body1_m_16" color="primary-200">
                {allSelected ? "선택 해제" : "전체 선택"}
              </Text>
            </Pressable>
          </View>
          <View style={styles.cards}>
            {apps.map((app) => {
              const checked = selected.has(app.id);
              return (
                <AppCard
                  key={app.id}
                  app={app}
                  minutes={usage.byApp[app.id] ?? 0}
                  hourlyWage={hourlyWage}
                  enabled={limits[app.id]?.enabled ?? false}
                  accessibilityLabel={`${app.name || "앱"}, ${checked ? "선택됨" : "선택 안 됨"}`}
                  onPress={() => toggle(app.id)}
                  trailing={<CheckCircle checked={checked} />}
                />
              );
            })}
          </View>
        </View>
      </ScrollView>

      {selected.size > 0 ? (
        <Animated.View
          entering={FadeInDown.duration(220).easing(EASE_OUT)}
          exiting={FadeOutDown.duration(160)}
          style={[
            styles.cta,
            { paddingBottom: Math.max(tokens.spacing[32], insets.bottom + tokens.spacing[8]) },
          ]}
        >
          <ActionButton label={`${selected.size}개 삭제하기`} onPress={() => setConfirming(true)} />
        </Animated.View>
      ) : null}

      <BottomSheet
        visible={confirming}
        onClose={() => setConfirming(false)}
        title={`앱 ${selected.size}개를 삭제할까요?`}
        actions={
          <>
            <ActionButton label="닫기" type="alpha" flex onPress={() => setConfirming(false)} />
            <ActionButton label="삭제하기" type="warning" flex onPress={remove} />
          </>
        }
      >
        <View style={styles.sheetBody}>
          <Text variant="body2_r_16" color="gray-200">
            {
              "오늘 쌓인 시간과 금액은 \n홈 합계·예상 손실·TOP 3에 그대로 남아요.\n삭제한 뒤부터는 측정과 알림이 멈춰요."
            }
          </Text>
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  done: { paddingHorizontal: tokens.spacing[10], paddingVertical: tokens.spacing[12] },
  container: {
    gap: tokens.spacing[24],
    paddingTop: tokens.spacing[20],
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingBottom: tokens.spacing[24],
  },
  withCta: { paddingBottom: 120 },
  heading: { gap: tokens.spacing[8] },
  list: { gap: tokens.spacing[12] },
  listHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cards: { gap: tokens.spacing[12] },
  // Figma: 아래 버튼 뒤를 배경색으로 서서히 덮는 그라데이션
  cta: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 60,
    paddingHorizontal: tokens.spacing["side-margin"],
    experimental_backgroundImage: `linear-gradient(0deg, ${tokens.palette["gray-1000"]} 55%, ${tokens.palette["gray-1000"]}00 100%)`,
  },
  sheetBody: { paddingHorizontal: tokens.spacing[20] },
});
