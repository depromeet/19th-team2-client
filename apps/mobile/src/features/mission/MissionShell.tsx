import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Screen } from "@/components/Screen";
import { type MissionType, missions } from "@/features/mock/data";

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

/** 미리 해보기(3.1.4)로 들어왔는지. 미리 해보기는 결과를 기록하지 않는다 */
export function useIsPreview(): boolean {
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  return preview === "1";
}

/** 3.3.2 다른 미션으로 바꾸기: 켜 둔 미션 중 지금과 다른 것으로 안내 화면을 다시 띄운다. 횟수 제한은 미정이라 두지 않는다 */
export function SwitchMission({ current }: { current?: MissionType }) {
  const preview = useIsPreview();
  const { type } = useLocalSearchParams<{ type?: MissionType }>();
  const now = current ?? type;
  const others = (Object.keys(missions) as MissionType[]).filter((t) => t !== now);
  const next = others[Math.floor(Math.random() * others.length)] ?? "quiz";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.replace({
          pathname: "/mission/guide",
          params: { type: next, preview: preview ? "1" : undefined },
        })
      }
      style={styles.switch}
    >
      <Text variant="caption2_r_12" color="fg-neutral-tertiary">
        다른 미션으로 바꾸기
      </Text>
    </Pressable>
  );
}

export function finishMission(type: MissionType, preview: boolean) {
  router.replace({
    pathname: "/mission/result",
    params: { type, preview: preview ? "1" : undefined },
  });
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
