import { formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { MainNav } from "@/components/DetailNav";
import { MenuCard, MenuRow } from "@/components/MenuCard";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { Toggle } from "@/components/Toggle";
import { signOut } from "@/features/auth/session";
import { profile } from "@/features/mock/data";
import { ProfileAvatar } from "@/features/my/ProfileAvatar";
import { WithdrawSheet } from "@/features/my/WithdrawSheet";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useCountUp } from "@/hooks/useCountUp";

// 홈 "1년 동안 쌓이면" 카드와 같은 보라 빛 배경
const cardBg = require("@/assets/images/home/year-card-bg.png");
const cardGlow = require("@/assets/images/home/year-card-glow.png");

/** 4. 마이페이지 메인 (HandOff 지온 작업실 > 마이페이지 최종 01·02) */
export default function MyScreen() {
  const { nickname, hourlyWage, liveActivity, setLiveActivity } = useSettings();
  const shownWage = useCountUp(hourlyWage);
  const [withdrawing, setWithdrawing] = useState(false);

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <MainNav title="마이" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* 4.1 프로필 */}
        <Animated.View entering={enterStagger(0)}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`${nickname}님, 계정 관리`}
            onPress={() => router.push("/my/account")}
            style={styles.profile}
          >
            <ProfileAvatar size={56} />
            <View style={styles.profileText}>
              <Text variant="title4_b_18" color="common-white">
                {`${nickname}님`}
              </Text>
              <Text variant="caption2_r_12" color="gray-300">
                {`${profile.provider} · 함께한 지 ${profile.daysTogether}일째`}
              </Text>
            </View>
            <Icon name="chevron-right" color="gray-500" />
          </PressableScale>
        </Animated.View>

        <View style={styles.content}>
          {/* 4.2 내 1시간의 가치 */}
          <Animated.View entering={enterStagger(1)} style={styles.wageCard}>
            <Image source={cardBg} style={StyleSheet.absoluteFill} contentFit="cover" />
            <Image source={cardGlow} style={StyleSheet.absoluteFill} contentFit="cover" />
            <View style={styles.wageRow}>
              <View style={styles.wageText}>
                <Text variant="body1_m_16" color="common-white">
                  내 1시간의 가치
                </Text>
                <View style={styles.wageValue}>
                  <Text variant="title1_b_28" color="common-white">
                    {formatWon(shownWage)}
                  </Text>
                  <Text variant="caption2_r_12" color="gray-200">
                    쓴 시간을 이 금액으로 계산해요
                  </Text>
                </View>
              </View>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="내 1시간의 가치 바꾸기"
                onPress={() => router.push("/my/wage")}
                style={styles.change}
              >
                <Text variant="caption1_m_12" color="common-white">
                  바꾸기
                </Text>
              </PressableScale>
            </View>
          </Animated.View>

          <Animated.View entering={enterStagger(2)}>
            <MenuCard title="설정">
              <MenuRow
                label="실시간 금액 표시"
                trailing={
                  <Toggle
                    value={liveActivity}
                    onChange={setLiveActivity}
                    accessibilityLabel="실시간 금액 표시"
                  />
                }
              />
              <MenuRow label="권한 관리" onPress={() => router.push("/my/permissions")} />
              <MenuRow label="앱 관리" onPress={() => router.push("/apps")} />
            </MenuCard>
          </Animated.View>

          <Animated.View entering={enterStagger(3)}>
            <MenuCard title="서비스 정보">
              <MenuRow label="문의하기" onPress={() => router.push("/my/inquiry")} />
              <MenuRow label="이용약관" onPress={() => router.push("/my/terms")} />
              <MenuRow label="개인정보처리방침" onPress={() => router.push("/my/privacy")} />
              <MenuRow label="버전정보" onPress={() => router.push("/my/version")} />
            </MenuCard>
          </Animated.View>

          <Animated.View entering={enterStagger(4)}>
            <MenuCard title="계정 관리">
              <MenuRow
                label="로그아웃"
                onPress={() =>
                  signOut()
                    .catch(() => {})
                    .finally(() => router.replace("/login"))
                }
              />
              {/* 앱 안에서 탈퇴할 수 있어야 앱스토어 심사를 통과한다 (4.6.4) */}
              <MenuRow label="회원 탈퇴" onPress={() => setWithdrawing(true)} />
            </MenuCard>
          </Animated.View>
        </View>
      </ScrollView>

      <WithdrawSheet visible={withdrawing} onClose={() => setWithdrawing(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  scroll: { paddingBottom: TAB_BAR_HEIGHT + tokens.spacing[24] },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 17,
    paddingVertical: tokens.spacing[24],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  profileText: { flex: 1, gap: tokens.spacing[8] },
  content: {
    gap: tokens.spacing[16],
    paddingTop: tokens.spacing[16],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  wageCard: {
    paddingTop: tokens.spacing[20],
    paddingRight: tokens.spacing[16],
    paddingBottom: tokens.spacing[20],
    paddingLeft: tokens.spacing[20],
    borderRadius: tokens.radius[24],
    overflow: "hidden",
    backgroundColor: tokens.palette["gray-900"],
  },
  wageRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  wageText: { gap: tokens.spacing[8] },
  wageValue: { gap: tokens.spacing[4] },
  change: {
    paddingVertical: tokens.spacing[8],
    paddingHorizontal: 14,
    borderRadius: 40,
    backgroundColor: tokens.palette["primary-700"],
  },
});
