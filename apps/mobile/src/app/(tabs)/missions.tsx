import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated from "react-native-reanimated";
import { enterStagger } from "@/components/motion";
import { PageDots } from "@/components/PageDots";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { Toggle } from "@/components/Toggle";
import { type MissionType, missions } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";

const catImage = require("../../../assets/images/characters/cat.png");

const CARD_WIDTH = 230;
const CARD_GAP = 16;

/** 3.1 미션 메인 (HandOff 프리런칭 mission) */
export default function MissionsScreen() {
  const { enabledMissions, toggleMission } = useSettings();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const types = Object.keys(missions) as MissionType[];
  const enabledCount = types.filter((type) => enabledMissions[type]).length;
  const sidePadding = (width - CARD_WIDTH) / 2;

  return (
    <Screen inTabs scroll background="bg-neutral-primary">
      <View style={styles.header}>
        <Text variant="title3_b_20">미션</Text>
      </View>

      <View style={styles.heading}>
        <Text variant="title2_b_24">내가 정하는 랜덤미션</Text>
        <Text variant="body2_r_14" color="fg-neutral-tertiary">
          {"원하는 미션을 미리 체험해보고\n나만의 랜덤미션 루틴을 설정해보세요"}
        </Text>
      </View>

      {/* 3.1.4 미리 해보기: 카드를 넘겨 고르고 바로 체험한다 (기록에는 반영하지 않음) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + CARD_GAP}
        decelerationRate="fast"
        style={styles.carousel}
        contentContainerStyle={{ paddingHorizontal: sidePadding, gap: CARD_GAP }}
        onMomentumScrollEnd={(e) =>
          setIndex(Math.round(e.nativeEvent.contentOffset.x / (CARD_WIDTH + CARD_GAP)))
        }
      >
        {types.map((type) => (
          <View key={type} style={styles.card}>
            <View style={styles.cardTexts}>
              <Text variant="title3_b_20" color="fg-inverse-primary">
                {missions[type].title}
              </Text>
              <Text variant="caption2_r_12" color="fg-inverse-secondary">
                {missions[type].description}
              </Text>
            </View>
            <Image source={catImage} style={styles.cat} contentFit="contain" />
            <PressableScale
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: "/mission/guide", params: { type, preview: "1" } })
              }
              style={styles.preview}
            >
              <Text variant="body1_m_14">미리해보기</Text>
            </PressableScale>
          </View>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        <PageDots count={types.length} index={index} />
      </View>

      <View style={styles.selectedHeader}>
        <Text variant="body1_m_14">선택한 미션</Text>
        <Text variant="body1_m_14" color="fg-neutral-tertiary">
          {String(enabledCount)}
        </Text>
      </View>
      <View style={styles.list}>
        {types.map((type, i) => {
          const on = enabledMissions[type];
          // 3.1.3 최소 1개는 켜져 있어야 랜덤 미션을 보낼 수 있어 마지막 하나는 끌 수 없게 한다 (미정 사항의 임시 처리).
          const locked = on && enabledCount === 1;
          return (
            <Animated.View key={type} entering={enterStagger(i)} style={styles.row}>
              <View style={styles.flex}>
                <Text variant="body1_m_16">{`${missions[type].title} 미션`}</Text>
                <Text variant="caption2_r_12" color="fg-neutral-tertiary">
                  {missions[type].steps[0]}
                </Text>
              </View>
              <Toggle
                value={on}
                onChange={() => {
                  if (!locked) toggleMission(type);
                }}
                accessibilityLabel={`${missions[type].title} 켜기`}
              />
            </Animated.View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { height: 56, justifyContent: "center" },
  heading: { marginTop: tokens.spacing[8], gap: tokens.spacing[8] },
  carousel: { marginTop: tokens.spacing[24], marginHorizontal: -tokens.spacing["side-margin"] },
  card: {
    width: CARD_WIDTH,
    height: 300,
    padding: tokens.spacing[20],
    borderRadius: tokens.radius[24],
    justifyContent: "space-between",
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["primary-500"]} 0%, ${tokens.palette["primary-200"]} 70%, ${tokens.palette["primary-100"]} 100%)`,
  },
  cardTexts: { gap: tokens.spacing[6] },
  cat: { alignSelf: "center", width: 110, height: 124 },
  preview: {
    height: 40,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["white-alpha-700"],
  },
  dots: { alignItems: "center", marginTop: tokens.spacing[16] },
  selectedHeader: {
    marginTop: tokens.spacing[24],
    marginBottom: tokens.spacing[12],
    flexDirection: "row",
    gap: tokens.spacing[4],
  },
  list: { gap: tokens.spacing[8] },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-70"],
  },
});
