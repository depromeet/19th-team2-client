import { formatDuration, formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { Card } from "@/components/Card";
import { Row } from "@/components/ListRow";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { Screen } from "@/components/Screen";
import { Toggle } from "@/components/Toggle";
import { profile } from "@/features/mock/data";
import { defaultAppLimit, useSettings } from "@/features/settings/SettingsProvider";
import { useCountUp } from "@/hooks/useCountUp";

const profileImage = require("../../../assets/images/characters/profile.png");

/** 4. 마이페이지 */
export default function MyScreen() {
  const { hourlyWage, limits, liveActivity, setLiveActivity } = useSettings();
  const limitCount = Object.keys(limits).length;
  const shownWage = useCountUp(hourlyWage);

  return (
    <Screen inTabs scroll>
      <View style={styles.header}>
        <Text variant="title3_b_20">마이</Text>
      </View>

      {/* 4.1 프로필 */}
      <Animated.View entering={enterStagger(0)}>
        <PressableScale onPress={() => router.push("/my/account")} style={styles.profile}>
          <Image source={profileImage} style={styles.avatar} />
          <View style={styles.flex}>
            <Text variant="title4_b_18">{`${profile.nickname}님`}</Text>
            <Text variant="caption2_r_12" color="fg-neutral-tertiary">
              {`${profile.provider} · 함께한 지 ${profile.daysTogether}일째`}
            </Text>
          </View>
          <Icon name="chevron-right" size={20} color="fg-neutral-tertiary" />
        </PressableScale>
      </Animated.View>

      {/* 4.2 내 1시간의 가치 */}
      <Animated.View entering={enterStagger(1)}>
        <Card style={styles.section}>
          <Text variant="caption2_r_12" color="fg-neutral-secondary">
            내 1시간의 가치
          </Text>
          <View style={styles.wageRow}>
            <Text variant="title2_b_24">{formatWon(shownWage)}</Text>
            <PressableScale
              accessibilityRole="button"
              onPress={() => router.push("/my/wage")}
              style={styles.change}
            >
              <Text variant="caption1_m_12">바꾸기</Text>
            </PressableScale>
          </View>
          <Text variant="caption2_r_12" color="fg-neutral-tertiary">
            쓴 시간을 이 금액으로 계산해요
          </Text>
        </Card>
      </Animated.View>

      <SectionTitle>설정</SectionTitle>
      <Card style={styles.list}>
        <Row label="제한 앱 관리" value={`${limitCount}개`} onPress={() => router.push("/apps")} />
        <Row
          label="미션 알림"
          value={`${formatDuration(defaultAppLimit.intervalMinutes)}마다`}
          onPress={() => router.push("/apps")}
        />
        <Row label="실시간 금액 표시">
          <Toggle
            value={liveActivity}
            onChange={setLiveActivity}
            accessibilityLabel="실시간 금액 표시"
          />
        </Row>
        <Row label="권한 관리" value="허용됨" onPress={() => {}} />
      </Card>

      <SectionTitle>도움말</SectionTitle>
      <Card style={styles.list}>
        <Row label="의견 보내기" onPress={() => {}} />
        <Row label="버전 정보" value={Constants.expoConfig?.version ?? "-"} />
      </Card>
    </Screen>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <View style={styles.sectionTitle}>
      <Text variant="caption1_m_12" color="fg-neutral-secondary">
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { height: 56, justifyContent: "center" },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[20],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  avatar: { width: 48, height: 48, borderRadius: tokens.radius.pill },
  section: { marginTop: tokens.spacing[12], gap: tokens.spacing[4] },
  wageRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  change: {
    paddingHorizontal: tokens.spacing[12],
    paddingVertical: tokens.spacing[6],
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-secondary"],
  },
  sectionTitle: { marginTop: tokens.spacing[24], marginBottom: tokens.spacing[8] },
  list: { paddingVertical: tokens.spacing[4], gap: 0 },
});
