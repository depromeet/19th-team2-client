import { tokens } from "@team2/shared";
import { Button, Text } from "@team2/ui";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import { enterStagger } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { SwitchMission, useIsPreview } from "@/features/mission/MissionShell";
import { type MissionType, missions } from "@/features/mock/data";

const images: Record<MissionType, number> = {
  quiz: require("../../../assets/images/characters/quiz.png"),
  breath: require("../../../assets/images/characters/breath.png"),
  standup: require("../../../assets/images/characters/mission-guide.png"),
  flip: require("../../../assets/images/characters/mission-guide.png"),
};

const screens = {
  quiz: "/mission/quiz",
  breath: "/mission/breath",
  standup: "/mission/standup",
  flip: "/mission/flip",
} as const satisfies Record<MissionType, string>;

/** 3.3.1 미션 시작 화면: 오늘의 랜덤 미션 안내 */
export default function MissionGuideScreen() {
  const { type = "quiz" } = useLocalSearchParams<{ type?: MissionType }>();
  const preview = useIsPreview();
  const mission = missions[type];

  // 캐릭터가 둥실 떠 있는 느낌
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withTiming(-8, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [float]);
  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));

  return (
    <Screen
      footer={
        <>
          <SwitchMission current={type} />
          <Button
            label="시작하기"
            onPress={() =>
              router.replace({
                pathname: screens[type],
                params: { type, preview: preview ? "1" : undefined },
              })
            }
          />
        </>
      }
      scroll
    >
      <Animated.View key={type} entering={FadeIn.duration(250)}>
        <View style={styles.badge}>
          <Text variant="caption2_b_12" color="fg-inverse-primary">
            {preview ? "미리 해보기" : "오늘의 랜덤 미션"}
          </Text>
        </View>
        <View style={styles.heading}>
          <Text variant="title1_b_28">{mission.title}</Text>
          <Text variant="body6_r_14" color="fg-neutral-tertiary">
            {mission.description}
          </Text>
        </View>
        <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.imageWrap}>
          <Animated.View style={floatStyle}>
            <Image source={images[type]} style={styles.image} contentFit="contain" />
          </Animated.View>
        </Animated.View>
        <View style={styles.steps}>
          {mission.steps.map((step, i) => (
            <Animated.View key={step} entering={enterStagger(i + 2)} style={styles.step}>
              <View style={styles.number}>
                <Text variant="caption2_b_12">{String(i + 1)}</Text>
              </View>
              <Text variant="body3_m_14">{step}</Text>
            </Animated.View>
          ))}
        </View>
      </Animated.View>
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
  imageWrap: { alignSelf: "center", marginVertical: tokens.spacing[24] },
  image: { width: 180, height: 180 },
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
