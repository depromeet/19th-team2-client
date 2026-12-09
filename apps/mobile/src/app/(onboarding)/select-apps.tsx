import { tokens } from "@team2/shared";
import { Button, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";
import { AppIcon } from "@/components/AppIcon";
import { AppPickerSheet } from "@/components/AppPickerSheet";
import { enterStagger } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { StepBar } from "@/components/StepBar";
import { TopBar } from "@/components/TopBar";
import { allApps } from "@/features/mock/data";
import { defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";

/** 0.4.1 제한 앱 선택 (HandOff 온보딩4_관리 앱 선택 전/완료) */
export default function SelectAppsScreen() {
  const { setLimit } = useSettings();
  const [selected, setSelected] = useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const picked = selected
    .map((id) => allApps.find((a) => a.id === id))
    .filter((a) => a !== undefined);

  const next = () => {
    for (const id of selected) setLimit(id, defaultAppLimit);
    router.push("/hourly-wage");
  };

  return (
    <Screen
      background="bg-neutral-primary"
      header={<TopBar back />}
      footer={<Button label="다음" disabled={selected.length === 0} onPress={next} />}
      scroll
    >
      <StepBar total={2} current={1} />
      <View style={styles.heading}>
        <Text variant="title2_b_24">{"제한할 앱을\n골라주세요"}</Text>
      </View>

      <Animated.View layout={LinearTransition} style={styles.list}>
        <View style={styles.row}>
          <View style={styles.placeholderIcon} />
          <View style={styles.flex}>
            <Text variant="body1_m_14" color="fg-neutral-disabled">
              {selected.length === 0 ? "앱" : "제한할 앱"}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setPickerOpen(true)}
            style={styles.add}
          >
            <Text variant="caption1_m_12" color="fg-secondary-primary">
              추가
            </Text>
          </Pressable>
        </View>

        {picked.map((app) => (
          <Animated.View
            key={app.id}
            entering={enterStagger(0, 0)}
            exiting={FadeOut.duration(150)}
            layout={LinearTransition}
            style={styles.row}
          >
            <AppIcon app={app} size={24} />
            <View style={styles.flex}>
              <Text variant="body1_m_14">{app.name}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${app.name} 삭제`}
              onPress={() => setSelected((prev) => prev.filter((id) => id !== app.id))}
              style={styles.remove}
            >
              <Text variant="caption1_m_12" color="fg-neutral-secondary">
                삭제
              </Text>
            </Pressable>
          </Animated.View>
        ))}
      </Animated.View>

      <AppPickerSheet
        visible={pickerOpen}
        apps={allApps.filter((a) => !selected.includes(a.id))}
        onClose={() => setPickerOpen(false)}
        onPick={(app) => {
          setSelected((prev) => [...prev, app.id]);
          setPickerOpen(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heading: { marginTop: tokens.spacing[24], marginBottom: tokens.spacing[20] },
  list: { gap: tokens.spacing[16] },
  row: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
  placeholderIcon: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius[4],
    backgroundColor: tokens.palette["gray-100"],
  },
  add: {
    paddingHorizontal: tokens.spacing[10],
    paddingVertical: tokens.spacing[6],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.color["bg-secondary-weak"],
  },
  remove: {
    paddingHorizontal: tokens.spacing[10],
    paddingVertical: tokens.spacing[6],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.palette["gray-100"],
  },
});
