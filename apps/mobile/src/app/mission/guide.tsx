import { tokens } from "@team2/shared";
import { Button, Text } from "@team2/ui";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Screen } from "@/components/Screen";
import { SwitchMission } from "@/features/mission/MissionShell";
import { type MissionType, missions } from "@/features/mock/data";

const images: Partial<Record<MissionType, number>> = {
  quiz: require("../../../assets/images/characters/quiz.png"),
  breath: require("../../../assets/images/characters/breath.png"),
  standup: require("../../../assets/images/characters/mission-guide.png"),
  flip: require("../../../assets/images/characters/mission-guide.png"),
};

const screens: Record<
  MissionType,
  "/mission/quiz" | "/mission/breath" | "/mission/standup" | "/mission/flip"
> = {
  quiz: "/mission/quiz",
  breath: "/mission/breath",
  standup: "/mission/standup",
  flip: "/mission/flip",
};

/** 3.3.1 미션 시작 화면: 오늘의 랜덤 미션 안내 */
export default function MissionGuideScreen() {
  const { type = "quiz" } = useLocalSearchParams<{ type?: MissionType }>();
  const mission = missions[type];

  return (
    <Screen
      footer={
        <>
          <SwitchMission />
          <Button label="시작하기" onPress={() => router.replace(screens[type])} />
        </>
      }
      scroll
    >
      <View style={styles.badge}>
        <Text variant="caption2_b_12" color="fg-inverse-primary">
          오늘의 랜덤 미션
        </Text>
      </View>
      <View style={styles.heading}>
        <Text variant="title1_b_28">{mission.title}</Text>
        <Text variant="body6_r_14" color="fg-neutral-tertiary">
          {mission.description}
        </Text>
      </View>
      <Image source={images[type]} style={styles.image} contentFit="contain" />
      <View style={styles.steps}>
        {mission.steps.map((step, i) => (
          <View key={step} style={styles.step}>
            <View style={styles.number}>
              <Text variant="caption2_b_12">{String(i + 1)}</Text>
            </View>
            <Text variant="body3_m_14">{step}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    marginTop: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[10],
    paddingVertical: tokens.spacing[4],
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["fg-neutral-primary"],
  },
  heading: { marginTop: tokens.spacing[12], gap: tokens.spacing[8] },
  image: { alignSelf: "center", width: 180, height: 180, marginVertical: tokens.spacing[24] },
  steps: {
    padding: tokens.spacing[16],
    gap: tokens.spacing[12],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  step: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[12] },
  number: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-secondary"],
    alignItems: "center",
    justifyContent: "center",
  },
});
