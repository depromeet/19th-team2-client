import { formatDuration, tokens } from "@team2/shared";
import { Button, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { AppIcon } from "@/components/AppIcon";
import { Checkbox } from "@/components/Checkbox";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { StepBar } from "@/components/StepBar";
import { TopBar } from "@/components/TopBar";
import { type MockApp, recommendedApps } from "@/features/mock/data";
import { defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";

/**
 * 0.4.1 제한 앱 선택.
 * iOS는 앱 목록을 직접 읽지 못해 실제로는 시스템 앱 선택 화면(FamilyActivityPicker)을 띄워야 한다. 연동 전까지 추천 목록으로 대신한다.
 */
export default function SelectAppsScreen() {
  const { setLimit } = useSettings();
  const [selected, setSelected] = useState<string[]>(recommendedApps.map((app) => app.id));

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));

  const next = () => {
    for (const id of selected) setLimit(id, defaultAppLimit);
    router.push("/hourly-wage");
  };

  return (
    <Screen
      header={<TopBar back />}
      footer={
        <Button
          label={
            selected.length > 0 ? `${selected.length}개 앱 제한하기` : "제한할 앱을 선택하세요"
          }
          disabled={selected.length === 0}
          onPress={next}
        />
      }
      scroll
    >
      <StepBar total={2} current={1} />
      <View style={styles.heading}>
        <Text variant="title1_b_28">{"제한할 앱을\n골라 주세요"}</Text>
        <Text variant="body5_r_15" color="fg-neutral-tertiary">
          많이 쓰는 앱을 먼저 추천했어요
        </Text>
      </View>
      <Text variant="caption1_b_13" color="fg-neutral-tertiary">
        추천 · 내가 가장 오래 쓰는 앱
      </Text>
      <View style={styles.list}>
        {recommendedApps.map((app, i) => (
          <Animated.View key={app.id} entering={enterStagger(i)}>
            <AppRow app={app} checked={selected.includes(app.id)} onPress={() => toggle(app.id)} />
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}

function AppRow({
  app,
  checked,
  onPress,
}: {
  app: MockApp;
  checked: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onPress}
      style={styles.row}
    >
      <AppIcon app={app} />
      <View style={styles.rowTexts}>
        <Text variant="sub2_b_15">{app.name}</Text>
        <Text variant="caption5_r_13" color="fg-neutral-tertiary">
          {`오늘 ${formatDuration(app.todayMinutes)}`}
        </Text>
      </View>
      <Checkbox checked={checked} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  heading: {
    marginTop: tokens.spacing[24],
    marginBottom: tokens.spacing[20],
    gap: tokens.spacing[8],
  },
  list: { marginTop: tokens.spacing[12], gap: tokens.spacing[8] },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  rowTexts: { flex: 1, gap: tokens.spacing[2] },
});
