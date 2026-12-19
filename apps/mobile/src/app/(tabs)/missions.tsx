import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, LinearTransition } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { Toast, useToast } from "@/components/Toast";
import { openMission } from "@/features/mission/MissionShell";
import { type MissionType, missions } from "@/features/mock/data";
import { useSettings } from "@/features/settings/SettingsProvider";

const bannerImage = require("../../../assets/images/missions/library/banner.png");
// 시안의 미션 카드·미리보기 이미지는 아직 한 종류(명상하기)뿐이라 모든 미션에 같은 이미지를 쓴다.
const cardImage = require("../../../assets/images/missions/library/card-rest.png");
const previewImage = require("../../../assets/images/missions/library/preview-rest.png");

type Tab = "all" | "mine";

/** 2.1 미션 홈 및 설정 (HandOff UI > 최종 MVP > 2.미션) */
export default function MissionsScreen() {
  const { enabledMissions, setMissionEnabled, enableAllMissions } = useSettings();
  const [tab, setTab] = useState<Tab>("all");
  const [selected, setSelected] = useState<MissionType | null>(null);
  const toast = useToast();
  const { width } = useWindowDimensions();
  // 2열 그리드: 양옆 여백 20, 카드 사이 12
  const cardWidth = (width - tokens.spacing["side-margin"] * 2 - tokens.spacing[12]) / 2;
  const types = Object.keys(missions) as MissionType[];
  const mine = types.filter((type) => enabledMissions[type]);
  const shown = tab === "all" ? types : mine;
  const allAdded = mine.length === types.length;

  const close = () => setSelected(null);
  const confirm = () => {
    if (!selected) return;
    const adding = !enabledMissions[selected];
    setMissionEnabled(selected, adding);
    close();
    toast.show(
      adding
        ? { icon: "check-circle", text: "랜덤 미션에 추가했어요" }
        : { icon: "delete", text: "랜덤 미션에서 제외했어요", dark: true },
    );
  };

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <View style={styles.topNav}>
          <Text variant="sub3_m_18" color="gray-50">
            미션
          </Text>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* *banner-img */}
          <Animated.View entering={enterStagger(0)} style={styles.section}>
            <View style={styles.banner}>
              <Image source={bannerImage} style={StyleSheet.absoluteFill} contentFit="cover" />
              <View style={styles.bannerTint} />
              <View style={styles.bannerTitle}>
                <Text variant="sub2_m_20" color="gray-100">
                  {"나의 미션 중 하나가\n랜덤으로 실행돼요."}
                </Text>
                {allAdded ? null : (
                  <ActionButton
                    label="모든 미션 추가하기"
                    onPress={() => {
                      enableAllMissions();
                      toast.show({ icon: "check-circle", text: "랜덤 미션에 추가했어요" });
                    }}
                    style={styles.bannerButton}
                  />
                )}
              </View>
            </View>
          </Animated.View>

          {/* tab (type=2) */}
          <View style={styles.tabs}>
            {(
              [
                ["all", "전체", types.length],
                ["mine", "나의 미션", mine.length],
              ] as const
            ).map(([key, label, count]) => {
              const on = tab === key;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => setTab(key)}
                  style={[styles.tab, on && styles.tabOn]}
                >
                  <Text variant="body1_m_16" color={on ? "gray-100" : "gray-500"}>
                    {label}
                  </Text>
                  <Text variant="body1_m_16" color={on ? "gray-400" : "gray-600"}>
                    {String(count)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.content}>
            {shown.length === 0 ? (
              <Animated.View entering={FadeIn.duration(200)} style={styles.empty}>
                <Icon name="alert-solid" />
                <View style={styles.emptyText}>
                  <Text variant="sub3_m_18" color="gray-500" align="center">
                    추가한 미션이 없어요
                  </Text>
                  <Text variant="body2_r_16" color="gray-500" align="center">
                    미션 없이 시간 낭비 알림만 보내드려요.
                  </Text>
                </View>
              </Animated.View>
            ) : (
              <Animated.View layout={LinearTransition} style={styles.grid}>
                {shown.map((type, i) => {
                  const added = enabledMissions[type];
                  return (
                    <Animated.View
                      key={type}
                      entering={enterStagger(i)}
                      style={{ width: cardWidth }}
                    >
                      <PressableScale
                        accessibilityRole="button"
                        accessibilityLabel={`${missions[type].title}, ${added ? "추가됨" : "추가 안 됨"}`}
                        onPress={() => setSelected(type)}
                        style={styles.card}
                      >
                        <Image
                          source={cardImage}
                          style={StyleSheet.absoluteFill}
                          contentFit="cover"
                        />
                        <View style={styles.cardShade} />
                        {/* badge: 추가됨=check, 아니면 plus */}
                        <View style={[styles.badge, added ? styles.badgeOn : styles.badgeOff]}>
                          <Icon name={added ? "check" : "plus"} size={16} color="gray-50" />
                        </View>
                        <View style={styles.cardText}>
                          <Text variant="sub3_m_18" color="gray-50">
                            {missions[type].title}
                          </Text>
                          <Text variant="body2_r_16" color="white-alpha-600">
                            {`${missions[type].duration} 소요`}
                          </Text>
                        </View>
                      </PressableScale>
                    </Animated.View>
                  );
                })}
              </Animated.View>
            )}
            {/* 끝까지 당겨 늘어날 때(iOS 바운스) 아래가 검정으로 갈라져 보이지 않게 같은 색을 이어 붙인다 */}
            <View style={styles.overscroll} />
          </View>
        </ScrollView>
      </SafeAreaView>

      <BottomSheet
        visible={selected !== null}
        onClose={close}
        title={selected ? missions[selected].title : ""}
        actions={
          <>
            <ActionButton label="닫기" type="alpha" flex onPress={close} />
            {selected && enabledMissions[selected] ? (
              <ActionButton label="제외하기" type="warning" flex onPress={confirm} />
            ) : (
              <ActionButton label="추가하기" flex onPress={confirm} />
            )}
          </>
        }
      >
        {selected ? (
          <View style={styles.sheetBody}>
            <Text variant="body2_r_16" color="gray-300">
              {missions[selected].summary}
            </Text>
            {/* 재생을 누르면 기록 없이 미리 해 본다 */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${missions[selected].title} 미리 해보기`}
              onPress={() => {
                const type = selected;
                close();
                openMission(type, { preview: true });
              }}
              style={styles.preview}
            >
              <Image source={previewImage} style={StyleSheet.absoluteFill} contentFit="cover" />
              <View style={styles.play}>
                <Icon name="play" />
              </View>
            </Pressable>
            <Text variant="body2_r_16" color="gray-300" align="center">
              {`${missions[selected].duration} 정도 소요돼요.`}
            </Text>
          </View>
        ) : null}
      </BottomSheet>

      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  topNav: {
    height: 52,
    justifyContent: "center",
    paddingLeft: tokens.spacing["side-margin"],
    paddingRight: tokens.spacing[8],
  },
  // 미션 영역(탭·목록)이 화면 끝까지 이어지도록 아래 여백은 목록 안에 둔다
  container: { flexGrow: 1, paddingTop: tokens.spacing[16] },
  section: { paddingHorizontal: tokens.spacing["side-margin"], marginBottom: tokens.spacing[32] },
  banner: {
    height: 280,
    padding: tokens.spacing[20],
    justifyContent: "flex-end",
    borderRadius: tokens.radius[24],
    overflow: "hidden",
    backgroundColor: tokens.palette["gray-900"],
  },
  // Figma: 이미지 위에 primary-alpha/200 → 투명 세로 그라데이션 (아래에서 위로)
  bannerTint: {
    position: "absolute",
    inset: 0,
    experimental_backgroundImage: `linear-gradient(0deg, ${tokens.palette["primary-alpha-200"]} 0%, ${tokens.palette["primary-alpha-200"]}11 46%, ${tokens.palette["primary-alpha-200"]}00 100%)`,
  },
  bannerTitle: { gap: tokens.spacing[12] },
  // Figma: primary/500 → #481E95 대각선 그라데이션. 끝 색은 팔레트에 없는 값이라 시안 값을 그대로 쓴다
  bannerButton: {
    experimental_backgroundImage: `linear-gradient(100deg, ${tokens.palette["primary-500"]} 0%, #481E95 100%)`,
  },
  tabs: {
    flexDirection: "row",
    gap: tokens.spacing[12],
    paddingHorizontal: tokens.spacing["side-margin"],
    backgroundColor: tokens.palette["gray-900"],
    borderBottomWidth: 1,
    borderBottomColor: tokens.palette["gray-700"],
  },
  tab: {
    flex: 1,
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing[4],
    marginBottom: -1,
    paddingHorizontal: tokens.spacing[12],
  },
  tabOn: { borderBottomWidth: 1, borderBottomColor: tokens.palette["gray-100"] },
  content: {
    flexGrow: 1,
    minHeight: 452,
    paddingTop: tokens.spacing[32],
    paddingBottom: tokens.spacing[64] + TAB_BAR_HEIGHT,
    paddingHorizontal: tokens.spacing["side-margin"],
    backgroundColor: tokens.palette["gray-900"],
  },
  overscroll: {
    position: "absolute",
    bottom: -1000,
    left: 0,
    right: 0,
    height: 1000,
    backgroundColor: tokens.palette["gray-900"],
  },
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: tokens.spacing[12], rowGap: 12 },
  card: {
    aspectRatio: 154 / 274,
    padding: tokens.spacing[12],
    justifyContent: "flex-end",
    borderRadius: tokens.radius[16],
    overflow: "hidden",
    backgroundColor: tokens.palette["gray-700"],
  },
  // Figma: 위 5% → 아래 70% 검정 그라데이션
  cardShade: {
    position: "absolute",
    inset: 0,
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["black-alpha-50"]} 0%, #000000B2 100%)`,
  },
  badge: {
    position: "absolute",
    top: 13,
    right: 13,
    width: 28,
    height: 28,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: tokens.palette["white-alpha-50"],
  },
  badgeOn: { backgroundColor: tokens.palette["primary-600"] },
  badgeOff: { backgroundColor: tokens.palette["black-alpha-500"] },
  cardText: {
    gap: tokens.spacing[2],
    paddingVertical: tokens.spacing[2],
    paddingHorizontal: tokens.spacing[4],
  },
  empty: { alignItems: "center", gap: tokens.spacing[16], paddingTop: tokens.spacing[64] },
  emptyText: { gap: tokens.spacing[4] },
  sheetBody: { gap: tokens.spacing[20], paddingHorizontal: tokens.spacing[20] },
  preview: {
    height: 237,
    borderRadius: tokens.radius[24],
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["gray-700"],
  },
  play: {
    width: 48,
    height: 48,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["black-alpha-800"],
  },
});
