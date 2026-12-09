import { costOf, formatDuration, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { AppIcon } from "@/components/AppIcon";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { allApps, type MockApp } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 2.1 등록한 앱 */
export default function AppsScreen() {
  const { limits, setLimit, hourlyWage } = useSettings();
  const [showTime, setShowTime] = useState(false);
  const apps = allApps.filter((app) => limits[app.id]);

  return (
    <Screen inTabs scroll>
      <View style={styles.header}>
        <Text variant="title1_b_28">{`등록한 앱 ${apps.length}`}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="제한할 앱 추가"
          onPress={() => router.push("/app-limit/new")}
          style={styles.add}
        >
          <Icon name="plus" color="fg-neutral-primary" />
        </Pressable>
      </View>

      {/* 2.1.2 금액·시간 보기 전환 */}
      <Pressable
        accessibilityRole="button"
        onPress={() => setShowTime(!showTime)}
        style={styles.switch}
      >
        <Text variant="caption2_b_12">{showTime ? "금액으로 보기" : "시간으로 보기"}</Text>
      </Pressable>

      <View style={styles.grid}>
        {apps.map((app, i) => {
          const limit = limits[app.id];
          if (!limit) return null;
          return (
            <Animated.View
              key={app.id}
              entering={enterStagger(i)}
              layout={LinearTransition.springify().damping(18)}
              style={styles.cell}
            >
              <AppCard
                app={app}
                enabled={limit.enabled}
                value={
                  showTime
                    ? `${formatDuration(app.todayMinutes)} 사용`
                    : `${formatWon(costOf(app.todayMinutes, hourlyWage))} 사용`
                }
                onToggle={() => setLimit(app.id, { ...limit, enabled: !limit.enabled })}
                onPress={() => router.push({ pathname: "/app-limit/[id]", params: { id: app.id } })}
              />
            </Animated.View>
          );
        })}
      </View>
    </Screen>
  );
}

function AppCard({
  app,
  enabled,
  value,
  onToggle,
  onPress,
}: {
  app: MockApp;
  enabled: boolean;
  value: string;
  onToggle: () => void;
  onPress: () => void;
}) {
  return (
    <PressableScale onPress={onPress} style={[styles.card, !enabled && styles.cardOff]}>
      <View style={styles.cardTop}>
        <AppIcon app={app} size={28} />
        {/* 2.1.3 제한 켜기·끄기 */}
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: enabled }}
          accessibilityLabel={`${app.name} 제한`}
          hitSlop={8}
          onPress={onToggle}
          style={[styles.power, enabled ? styles.powerOn : styles.powerOff]}
        >
          <Icon
            name="power"
            size={18}
            color={enabled ? "fg-inverse-primary" : "fg-neutral-tertiary"}
          />
        </Pressable>
      </View>
      <View style={styles.cardTexts}>
        <Text variant="title5_b_16" numberOfLines={1}>
          {app.name}
        </Text>
        <Text variant="caption4_m_12" color="fg-neutral-secondary">
          {value}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: tokens.spacing[16],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  add: {
    width: 44,
    height: 44,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-primary"],
    alignItems: "center",
    justifyContent: "center",
  },
  switch: {
    alignSelf: "flex-start",
    marginTop: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[8],
    paddingVertical: tokens.spacing[8],
    borderRadius: tokens.radius[8],
    borderWidth: tokens.stroke[1],
    borderColor: tokens.color["border-neutral-tertiary"],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  grid: {
    marginTop: tokens.spacing[8],
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.spacing[12],
  },
  cell: { width: "47.5%" },
  card: {
    height: 112,
    padding: tokens.spacing[12],
    justifyContent: "space-between",
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  // 꺼진 앱은 흐리게 (2.1.3)
  cardOff: { opacity: 0.5 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  power: {
    width: 32,
    height: 32,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  powerOn: { backgroundColor: tokens.color["fg-neutral-primary"] },
  powerOff: { backgroundColor: tokens.palette["gray-200"] },
  cardTexts: { gap: tokens.spacing[2] },
});
