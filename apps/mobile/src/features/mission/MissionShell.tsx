import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Screen } from "@/components/Screen";
import type { MissionType } from "@/features/mock/data";

type MissionShellProps = {
  title: string;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

/** 미션 진행 화면 공통 틀: 제목 줄 + 본문 + 하단 "다른 미션으로 바꾸기" */
export function MissionShell({ title, right, children, footer }: MissionShellProps) {
  return (
    <Screen
      header={
        <View style={styles.header}>
          <Text variant="title4_b_18">{title}</Text>
          {right}
        </View>
      }
      footer={footer ?? <SwitchMission />}
    >
      {children}
    </Screen>
  );
}

export function SwitchMission() {
  // 3.3.2 다른 미션으로 바꾸기. 바꾸기 횟수 제한은 미정이라 두지 않는다.
  return (
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.switch}>
      <Text variant="caption5_r_13" color="fg-neutral-tertiary">
        다른 미션으로 바꾸기
      </Text>
    </Pressable>
  );
}

export function finishMission(type: MissionType) {
  router.replace({ pathname: "/mission/result", params: { type } });
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    paddingHorizontal: tokens.spacing["side-margin"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switch: { alignSelf: "center", padding: tokens.spacing[8] },
});
