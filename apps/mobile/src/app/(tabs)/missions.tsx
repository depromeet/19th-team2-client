import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { useState } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { missionInfo, track } from "@/features/analytics/analytics";
import { CameraDialog } from "@/features/mission/CameraDialog";
import { ensureCamera } from "@/features/mission/cameraPermission";
import { openMission } from "@/features/mission/MissionShell";
import { type MissionType, missions, missionTypes } from "@/features/mock/data";

// 목록 카드 그림 (2.1.1)
const thumbnails: Record<MissionType, number> = {
  singing: require("../../../assets/images/missions/library/singing.webp"),
  cat: require("../../../assets/images/missions/library/cat.webp"),
  pop: require("../../../assets/images/missions/library/pop.webp"),
  tree: require("../../../assets/images/missions/library/tree.webp"),
  v: require("../../../assets/images/missions/library/v.webp"),
  rest: require("../../../assets/images/missions/library/rest.webp"),
};

// 상세 시트의 미리보기 그림 (2.1.2)
const previews: Record<MissionType, number> = {
  singing: require("../../../assets/images/missions/preview/singing.webp"),
  cat: require("../../../assets/images/missions/preview/cat.webp"),
  pop: require("../../../assets/images/missions/preview/pop.webp"),
  tree: require("../../../assets/images/missions/preview/tree.webp"),
  v: require("../../../assets/images/missions/preview/v.webp"),
  rest: require("../../../assets/images/missions/preview/rest.webp"),
};

/** 2.1 미션 메인. 카드를 누르면 상세 시트에서 체험해 볼 수 있다 */
export default function MissionsScreen() {
  const [selected, setSelected] = useState<MissionType | null>(null);
  const { width } = useWindowDimensions();
  // 2열 그리드: 양옆 여백 20, 카드 사이 12
  const cardWidth = (width - tokens.spacing["side-margin"] * 2 - tokens.spacing[12]) / 2;
  const [cameraBlocked, setCameraBlocked] = useState(false);
  const click = (button_name: "preview" | "close") => {
    if (!selected) return;
    track("button_click", {
      sheet_name: "mission_detail",
      button_name,
      ...missionInfo(selected, true),
    });
  };
  const open = (type: MissionType) => {
    setSelected(type);
    track("bottom_sheet_view", { sheet_name: "mission_detail", ...missionInfo(type, true) });
  };
  const close = () => {
    click("close");
    setSelected(null);
  };
  const preview = async () => {
    if (!selected) return;
    click("preview");
    if (selected === "v") {
      // 처음 뜬 팝업에서 거부하면 상세 시트에 그대로 머문다
      const camera = await ensureCamera("mission_home");
      if (camera === "blocked") setCameraBlocked(true);
      if (camera !== "granted") return;
    }
    setSelected(null);
    openMission(selected, { preview: true });
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.title}>
          <Text variant="sub1_m_24" color="gray-700">
            {"알림 미션은 \n랜덤으로 실행돼요"}
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.count}>
            <Text variant="body1_m_16" color="gray-500">
              전체 미션
            </Text>
            <Text variant="body1_m_16" color="primary-300">
              {String(missionTypes.length)}
            </Text>
          </View>
          <View style={styles.grid}>
            {missionTypes.map((type, i) => (
              <Animated.View key={type} entering={enterStagger(i)} style={{ width: cardWidth }}>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={`${missions[type].title}, ${missions[type].seconds}초 소요`}
                  onPress={() => open(type)}
                  style={styles.card}
                >
                  <Image source={thumbnails[type]} style={styles.thumbnail} contentFit="cover" />
                  <View style={styles.caption}>
                    <Text variant="sub3_m_18" color="gray-600" align="center">
                      {missions[type].title}
                    </Text>
                    <Text variant="caption2_r_12" color="gray-500" align="center">
                      {`${missions[type].seconds}초 소요`}
                    </Text>
                  </View>
                </PressableScale>
              </Animated.View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* 2.1.2 미션 상세 및 미리 체험 */}
      <BottomSheet
        visible={selected !== null}
        onClose={close}
        actions={
          <>
            <ActionButton label="닫기" type="secondary" flex onPress={close} />
            <ActionButton label="체험하기" flex onPress={preview} />
          </>
        }
      >
        {selected ? (
          <View style={styles.sheet}>
            <View style={styles.sheetTitle}>
              <Text variant="sub3_m_18" color="gray-700">
                {missions[selected].title}
              </Text>
              <Text variant="body2_r_14" color="gray-500">
                {missions[selected].previewSummary}
              </Text>
            </View>
            <Image source={previews[selected]} style={styles.preview} contentFit="cover" />
            <Text variant="body1_m_14" color="gray-500" align="center">
              {`${missions[selected].seconds}초 정도 소요돼요`}
            </Text>
            <CameraDialog
              visible={cameraBlocked}
              onClose={() => setCameraBlocked(false)}
              screen="mission_home"
              mission={missionInfo(selected, true)}
            />
          </View>
        ) : null}
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  container: {
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingBottom: tokens.spacing["bottom-margin"],
  },
  title: { paddingVertical: tokens.spacing[16] },
  section: { gap: tokens.spacing[16] },
  count: { flexDirection: "row", gap: tokens.spacing[4] },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: tokens.spacing[12],
    rowGap: tokens.spacing[20],
  },
  card: { gap: tokens.spacing[10] },
  caption: { gap: tokens.spacing[2] },
  thumbnail: {
    aspectRatio: 154 / 277,
    borderRadius: tokens.radius[20],
    borderWidth: 1,
    borderColor: tokens.palette["black-alpha-50"],
    backgroundColor: tokens.palette["gray-100"],
  },
  sheet: {
    gap: tokens.spacing[20],
    paddingVertical: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[20],
  },
  sheetTitle: { gap: tokens.spacing[4] },
  preview: {
    height: 237,
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["gray-100"],
  },
});
