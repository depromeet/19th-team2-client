import { costOf, formatDuration, formatWon, tokens } from "@team2/shared";
import { Button, Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { AppIcon } from "@/components/AppIcon";
import { Dialog } from "@/components/Dialog";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { allApps, type MockApp } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 2.1 앱 메인 (HandOff 프리런칭 app) */
export default function AppsScreen() {
  const { limits, setLimit, removeLimit, hourlyWage } = useSettings();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState<MockApp | null>(null);
  const apps = allApps.filter((app) => limits[app.id]);

  return (
    <Screen inTabs scroll background="bg-neutral-secondary">
      <View style={styles.header}>
        <Text variant="title3_b_20">앱</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="제한할 앱 추가"
          hitSlop={8}
          onPress={() => router.push("/app-limit/new")}
        >
          <Icon name="plus" color="fg-neutral-primary" />
        </Pressable>
      </View>

      <View style={styles.subHeader}>
        <Text variant="body1_m_14" color="fg-neutral-secondary">
          제어할 앱을 관리해보세요
        </Text>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setEditing(!editing)}>
          <Text
            variant="caption2_r_12"
            color={editing ? "fg-brand-primary" : "fg-neutral-tertiary"}
          >
            {editing ? "완료" : "편집"}
          </Text>
        </Pressable>
      </View>

      <Animated.View layout={LinearTransition} style={styles.list}>
        {apps.map((app, i) => {
          const limit = limits[app.id];
          if (!limit) return null;
          const used = app.todayMinutes > 0;
          return (
            <Animated.View
              key={app.id}
              entering={enterStagger(i)}
              exiting={FadeOut.duration(150)}
              layout={LinearTransition.springify().damping(18)}
            >
              <PressableScale
                onPress={() => router.push({ pathname: "/app-limit/[id]", params: { id: app.id } })}
                style={[styles.row, !limit.enabled && styles.rowOff]}
              >
                <AppIcon app={app} size={28} />
                <View style={styles.flex}>
                  <Text variant="body1_m_14">{app.name}</Text>
                  {used ? (
                    <View style={styles.usage}>
                      <Text variant="caption2_r_12" color="fg-neutral-tertiary">
                        {formatDuration(app.todayMinutes)}
                      </Text>
                      <Text variant="caption2_r_12" color="fg-brand-primary">
                        {formatWon(costOf(app.todayMinutes, hourlyWage), { signed: true })}
                      </Text>
                    </View>
                  ) : (
                    <Text variant="caption2_r_12" color="fg-neutral-disabled">
                      앱 사용 전
                    </Text>
                  )}
                </View>
                {editing ? (
                  <Animated.View entering={FadeIn.duration(150)}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setDeleting(app)}
                      style={styles.delete}
                    >
                      <Text variant="caption1_m_12" color="fg-neutral-secondary">
                        삭제
                      </Text>
                    </Pressable>
                  </Animated.View>
                ) : (
                  // 2.1.3 제한 켜기·끄기: 알림(미션)이 켜져 있으면 파란 벨
                  <Pressable
                    accessibilityRole="switch"
                    accessibilityState={{ checked: limit.enabled }}
                    accessibilityLabel={`${app.name} 미션 알림`}
                    hitSlop={10}
                    onPress={() => setLimit(app.id, { ...limit, enabled: !limit.enabled })}
                  >
                    <Icon
                      name="bell"
                      size={20}
                      color={limit.enabled ? "fg-brand-primary" : "fg-neutral-disabled"}
                    />
                  </Pressable>
                )}
              </PressableScale>
            </Animated.View>
          );
        })}
      </Animated.View>

      <Dialog
        visible={deleting !== null}
        onDismiss={() => setDeleting(null)}
        title="정말 삭제할까요?"
        description="다시 되돌릴 수 없어요"
        actions={
          <View style={styles.actions}>
            <Button label="취소" variant="secondary" flex onPress={() => setDeleting(null)} />
            <Button
              label="삭제하기"
              flex
              onPress={() => {
                if (deleting) removeLimit(deleting.id);
                setDeleting(null);
              }}
            />
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: tokens.spacing[12],
  },
  list: {
    padding: tokens.spacing[4],
    gap: tokens.spacing[2],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[12],
    paddingVertical: tokens.spacing[10],
    borderRadius: tokens.radius[16],
  },
  rowOff: { opacity: 0.6 },
  usage: { flexDirection: "row", gap: tokens.spacing[4] },
  delete: {
    paddingHorizontal: tokens.spacing[10],
    paddingVertical: tokens.spacing[4],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.palette["gray-100"],
  },
  actions: { flexDirection: "row", gap: tokens.spacing[8] },
});
