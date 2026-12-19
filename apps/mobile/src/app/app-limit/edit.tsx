import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { CheckCircle } from "@/components/CheckCircle";
import { DetailNav } from "@/components/DetailNav";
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
      <DetailNav title="앱 편집" />
      <ScrollView contentContainerStyle={styles.container}>
        <Text variant="title2_b_24" color="gray-50">
          {"삭제할 앱을\n골라주세요"}
        </Text>
        <View style={styles.list}>
          <View style={styles.listHeader}>
            <Text variant="body1_m_16" color="gray-50">
              {selected.size > 0 ? `${selected.size}개 선택됨` : `등록된 앱 ${apps.length}`}
            </Text>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() =>
                setSelected(allSelected ? new Set() : new Set(apps.map((app) => app.id)))
              }
            >
              <Text variant="body2_r_16" color="gray-300">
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
                  accessibilityLabel={`${app.name || "앱"}, ${checked ? "선택됨" : "선택 안 됨"}`}
                  onPress={() => toggle(app.id)}
                  trailing={<CheckCircle checked={checked} />}
                />
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.cta,
          { paddingBottom: Math.max(tokens.spacing[32], insets.bottom + tokens.spacing[8]) },
        ]}
      >
        <ActionButton
          label="삭제하기"
          disabled={selected.size === 0}
          onPress={() => setConfirming(true)}
        />
      </View>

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
              "오늘까지 기록된 시간과 금액은 유지돼요.\n삭제 이후에는 사용 시간 측정과 알림이 중단돼요."
            }
          </Text>
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  container: {
    gap: tokens.spacing[24],
    paddingTop: tokens.spacing[20],
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingBottom: tokens.spacing[24],
  },
  list: { gap: tokens.spacing[12] },
  listHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cards: { gap: tokens.spacing[12] },
  cta: { paddingTop: tokens.spacing[12], paddingHorizontal: tokens.spacing["side-margin"] },
  sheetBody: { paddingHorizontal: tokens.spacing[20] },
});
