import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { Toggle } from "@/components/Toggle";
import { type MissionType, missions } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";

const catImage = require("../../../assets/images/characters/cat.png");

/** 3.1 미션 홈 */
export default function MissionsScreen() {
  const { enabledMissions, toggleMission, missionStats } = useSettings();
  const types = Object.keys(missions) as MissionType[];
  const enabledCount = types.filter((type) => enabledMissions[type]).length;

  return (
    <Screen inTabs scroll>
      <View style={styles.header}>
        <Text variant="title3_b_20">미션</Text>
      </View>

      {/* 3.1.1 오늘 미션 현황 */}
      <View style={styles.stats}>
        <StatRow label="오늘 받은 미션" value={`${missionStats.received}번`} />
        <StatRow label="멈추기 성공 횟수" value={`${missionStats.stopped}번`} />
      </View>

      <View style={styles.heading}>
        <Text variant="title4_b_18">{`미션 ${types.length}`}</Text>
        <Text variant="caption5_r_13" color="fg-neutral-tertiary">
          켜 둔 미션 중 하나가 랜덤으로 나와요
        </Text>
      </View>

      <View style={styles.grid}>
        {types.map((type, i) => {
          const on = enabledMissions[type];
          // 3.1.3 최소 1개는 켜져 있어야 랜덤 미션을 보낼 수 있어 마지막 하나는 끌 수 없게 한다 (미정 사항의 임시 처리).
          const locked = on && enabledCount === 1;
          return (
            <Animated.View
              key={type}
              entering={enterStagger(i)}
              style={[styles.card, !on && styles.cardOff]}
            >
              <View style={styles.illustration}>
                <Image source={catImage} style={styles.cat} contentFit="contain" />
                {/* 3.1.4 미리 해보기: 꺼진 미션도 실행 가능, 기록에는 반영하지 않는다 */}
                <PressableScale
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({ pathname: "/mission/guide", params: { type, preview: "1" } })
                  }
                  style={styles.preview}
                >
                  <Text variant="caption2_b_12" color="fg-neutral-secondary">
                    미리해보기
                  </Text>
                </PressableScale>
              </View>
              <View style={styles.cardFooter}>
                <View style={styles.flex}>
                  <Text variant="sub2_b_15">{missions[type].title}</Text>
                  <Text variant="caption6_r_12" color="fg-neutral-tertiary" numberOfLines={1}>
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
              </View>
            </Animated.View>
          );
        })}
      </View>
    </Screen>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text variant="body3_m_14">{label}</Text>
      <View style={styles.statValue}>
        <Text variant="sub3_b_14">{value}</Text>
        <Icon name="chevron-right" size={16} color="fg-neutral-tertiary" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { height: 56, justifyContent: "center" },
  stats: {
    padding: tokens.spacing[16],
    gap: tokens.spacing[12],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  statRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statValue: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[4] },
  heading: {
    marginTop: tokens.spacing[24],
    marginBottom: tokens.spacing[12],
    gap: tokens.spacing[2],
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: tokens.spacing[12] },
  card: { width: "47.5%", gap: tokens.spacing[8] },
  cardOff: { opacity: 0.5 },
  illustration: {
    height: 140,
    borderRadius: tokens.radius[16],
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: tokens.spacing[8],
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["blue-100"]}, ${tokens.palette["blue-300"]})`,
  },
  cat: { width: 87, height: 97 },
  preview: {
    marginTop: tokens.spacing[4],
    paddingHorizontal: tokens.spacing[12],
    paddingVertical: tokens.spacing[4],
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["white-alpha-800"],
  },
  cardFooter: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
});
