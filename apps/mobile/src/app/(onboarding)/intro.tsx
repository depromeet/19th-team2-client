import { formatWon, tokens } from "@team2/shared";
import { Button, Text } from "@team2/ui";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { PageDots } from "@/components/PageDots";
import { Screen } from "@/components/Screen";
import { type MissionType, missions } from "@/features/mock/data";

const PAGES = 3;

/** 0.2 서비스 소개: 시간=돈 → 미션 → 알림. 건너뛰기는 권한 안내로 */
export default function IntroScreen() {
  const [page, setPage] = useState(0);
  const { width } = useWindowDimensions();
  const pager = useRef<ScrollViewInstance>(null);
  const goTo = (next: number) => pager.current?.scrollTo({ x: next * width, animated: true });
  const goPermissions = () => router.replace("/permissions");
  const isLast = page === PAGES - 1;

  return (
    <Screen
      background="bg-neutral-primary"
      header={
        <View style={styles.header}>
          <PageDots count={PAGES} index={page} />
          <Pressable accessibilityRole="button" hitSlop={8} onPress={goPermissions}>
            <Text variant="body6_r_14" color="fg-neutral-tertiary">
              건너뛰기
            </Text>
          </Pressable>
        </View>
      }
      footer={
        <>
          {isLast ? (
            <Text variant="caption5_r_13" color="fg-neutral-tertiary" align="center">
              {"제한 시간은 기본 1시간으로 설정돼요\n설정에서 언제든 바꿀 수 있어요"}
            </Text>
          ) : null}
          <Button
            label={isLast ? "시작하기" : "다음"}
            onPress={() => (isLast ? goPermissions() : goTo(page + 1))}
          />
        </>
      }
    >
      {/* 옆으로 넘기거나 다음 버튼으로 이동한다 */}
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={[styles.pager, { width }]}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {[
          <TimeIsMoney key="time" />,
          <MissionIntro key="mission" />,
          <AlertIntro key="alert" />,
        ].map((content, i) => (
          <View key={content.key} style={[styles.page, { width }]}>
            {page === i ? (
              <Animated.View entering={FadeInDown.duration(380)}>{content}</Animated.View>
            ) : (
              content
            )}
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

function Heading({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.heading}>
      <Text variant="title2_b_24">{title}</Text>
      <Text variant="body6_r_14" color="fg-neutral-tertiary">
        {description}
      </Text>
    </View>
  );
}

/** 0.2.1 시간=돈 소개 */
function TimeIsMoney() {
  return (
    <View>
      <Heading
        title={"흘려보낸 시간을\n돈으로 보여 드려요"}
        description={"내 시급으로 계산해서\n얼마나 썼는지 바로 알려 줘요"}
      />
      <View style={styles.example}>
        <Text variant="caption5_r_13" color="fg-neutral-tertiary">
          예시
        </Text>
        <View style={styles.exampleCard}>
          <Text variant="body6_r_14" color="fg-neutral-secondary">
            오늘 인스타그램
          </Text>
          <Text variant="title1_b_28">1시간 15분</Text>
        </View>
        <View style={styles.exampleCard}>
          <Text variant="body6_r_14" color="fg-neutral-secondary">
            내 시급으로 바꾸면
          </Text>
          <Text variant="head3_b_32">{formatWon(15000)}</Text>
        </View>
        <Text variant="caption1_b_13" align="right">
          {`= 일주일이면 ${formatWon(105000)}`}
        </Text>
      </View>
    </View>
  );
}

/** 0.2.2 미션 소개: 카드를 옆으로 넘겨 보며 미션 종류 안내 */
function MissionIntro() {
  const types = Object.keys(missions) as MissionType[];
  return (
    <View>
      <Heading
        title={"이런 미션으로\n잠깐 멈출 수 있어요"}
        description={"다른 앱을 오래 쓰면\n미션 중 하나가 찾아와요"}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={230 + tokens.spacing[16]}
        decelerationRate="fast"
        contentContainerStyle={styles.carousel}
        style={styles.carouselView}
      >
        {types.map((type) => (
          <View key={type} style={styles.missionCard}>
            <View style={styles.missionIcon}>
              <Text variant="title5_b_16" color="fg-brand-primary">
                ?
              </Text>
            </View>
            <View style={styles.missionTexts}>
              <Text variant="title3_b_20">{missions[type].title}</Text>
              <Text variant="body6_r_14" color="fg-neutral-secondary" numberOfLines={1}>
                {missions[type].steps[0]}
              </Text>
            </View>
            <View style={styles.duration}>
              <Text variant="body3_m_14" color="fg-neutral-secondary">
                {missions[type].duration}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

/** 0.2.3 알림 안내 */
function AlertIntro() {
  return (
    <View>
      <Heading
        title={"앱을 오래 쓰면\n미션이 찾아와요"}
        description={"정해 둔 시간을 넘기면\n알림으로 잠깐 멈출 기회를 드려요"}
      />
      <View style={styles.alertExample}>
        <Text variant="caption5_r_13" color="fg-neutral-tertiary">
          오늘 인스타그램
        </Text>
        <Text variant="title2_b_24">1시간 2분</Text>
        <View style={styles.usageBar} />
        <Text variant="caption6_r_12" color="fg-neutral-secondary">
          제한 1시간 · 2분 넘었어요
        </Text>
        <View style={styles.notification}>
          <View style={styles.appIcon} />
          <View>
            <Text variant="caption1_b_13">{`유튜브로 ${formatWon(10200, { signed: true })}`}</Text>
            <Text variant="caption6_r_12" color="fg-neutral-tertiary">
              30초 미션 해 볼까요?
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pager: { marginHorizontal: -tokens.spacing["side-margin"] },
  page: { paddingHorizontal: tokens.spacing["side-margin"] },
  header: {
    height: 36,
    paddingHorizontal: tokens.spacing["side-margin"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heading: { marginTop: tokens.spacing[28], gap: tokens.spacing[10] },
  example: { marginTop: tokens.spacing[64], gap: tokens.spacing[12] },
  exampleCard: {
    height: 100,
    justifyContent: "center",
    paddingHorizontal: tokens.spacing[24],
    gap: tokens.spacing[4],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-neutral-secondary"],
  },
  carouselView: { marginTop: tokens.spacing[64], marginHorizontal: -tokens.spacing["side-margin"] },
  carousel: { paddingHorizontal: tokens.spacing[64], gap: tokens.spacing[16] },
  missionCard: {
    width: 230,
    padding: tokens.spacing[20],
    gap: tokens.spacing[32],
    borderRadius: tokens.radius[24],
    backgroundColor: tokens.palette["gray-50"],
  },
  missionIcon: {
    width: 36,
    height: 36,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-primary"],
    alignItems: "center",
    justifyContent: "center",
  },
  missionTexts: { gap: tokens.spacing[4] },
  duration: {
    height: 44,
    borderRadius: tokens.radius[12],
    backgroundColor: tokens.color["bg-surface-primary"],
    alignItems: "center",
    justifyContent: "center",
  },
  alertExample: {
    marginTop: tokens.spacing[64],
    marginHorizontal: tokens.spacing[32],
    padding: tokens.spacing[24],
    gap: tokens.spacing[8],
    borderRadius: tokens.radius[36],
    experimental_backgroundImage: `linear-gradient(180deg, ${tokens.palette["gray-50"]}, ${tokens.palette["gray-100"]})`,
  },
  usageBar: {
    height: 8,
    borderRadius: tokens.radius[4],
    backgroundColor: tokens.color["fg-neutral-primary"],
  },
  notification: {
    marginTop: tokens.spacing[16],
    marginHorizontal: -tokens.spacing[8],
    padding: tokens.spacing[16],
    flexDirection: "row",
    gap: tokens.spacing[12],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.palette["black-alpha-100"],
  },
  appIcon: {
    width: 36,
    height: 36,
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
});
