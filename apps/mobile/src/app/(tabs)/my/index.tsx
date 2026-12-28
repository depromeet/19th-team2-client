import { formatWon, tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import Constants from "expo-constants";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { SmallButton } from "@/components/ActionButton";
import { MenuCard, MenuRow } from "@/components/MenuCard";
import { enterStagger } from "@/components/motion";
import { PressableScale } from "@/components/PressableScale";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { Toast, useToast } from "@/components/Toast";
import { Toggle } from "@/components/Toggle";
import {
  analyticsAvailable,
  isCollecting,
  setCollecting,
  track,
} from "@/features/analytics/analytics";
import { useAccountSummary } from "@/features/my/accountSummary";
import { CONTACT_EMAIL } from "@/features/my/legal";
import { ProfileAvatar } from "@/features/my/ProfileAvatar";
import { SignOutSheet } from "@/features/my/SignOutSheet";
import { WithdrawSheet } from "@/features/my/WithdrawSheet";
import { useSettings } from "@/features/settings/SettingsProvider";
import { useCountUp } from "@/hooks/useCountUp";

const INQUIRY_URL = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[Pauz] 문의")}`;

/** 3.1 마이페이지 메인 */
export default function MyScreen() {
  const { nickname, hourlyWage } = useSettings();
  const { provider, together } = useAccountSummary();
  const shownWage = useCountUp(hourlyWage);
  const [signingOut, setSigningOut] = useState(false);
  const toast = useToast();
  const [withdrawing, setWithdrawing] = useState(false);

  const [collecting, setCollectingState] = useState(true);
  useEffect(() => {
    isCollecting().then(setCollectingState);
  }, []);
  const changeCollecting = (on: boolean) => {
    setCollectingState(on);
    setCollecting(on).catch(() => {
      setCollectingState(!on);
      toast.show({ icon: "alert", text: "설정값을 저장하지 못했어요" });
    });
  };

  const inquire = () => {
    Linking.openURL(INQUIRY_URL).catch(() =>
      toast.show({ icon: "alert", text: "메일 앱을 열 수 없어요" }),
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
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
              <Text variant="sub2_m_20" color="gray-700">
                {`${nickname}님`}
              </Text>
              {(provider || together) && (
                <Text variant="body3_r_14" color="gray-500">
                  {[provider, together].filter(Boolean).join(" · ")}
                </Text>
              )}
            </View>
            <Icon name="chevron-right" color="gray-500" />
          </PressableScale>
        </Animated.View>

        <View style={styles.content}>
          {/* 4.2 내 1시간의 가치 */}
          <Animated.View entering={enterStagger(1)} style={styles.wageCard}>
            <View style={styles.wageRow}>
              <View style={styles.wageText}>
                <Text variant="body1_m_14" color="gray-700">
                  내 1시간의 가치
                </Text>
                <View style={styles.wageValue}>
                  <Text variant="title1_b_28" color="gray-600">
                    {formatWon(shownWage)}
                  </Text>
                  <Text variant="caption2_r_12" color="gray-500">
                    쓴 시간을 이 금액으로 계산해요
                  </Text>
                </View>
              </View>
              <SmallButton
                label="변경"
                accessibilityLabel="내 1시간의 가치 변경"
                onPress={() => {
                  track("button_click", { button_name: "hourly_wage" });
                  router.push("/my/wage");
                }}
              />
            </View>
          </Animated.View>

          <Animated.View entering={enterStagger(2)}>
            <MenuCard title="설정">
              {/* "실시간 금액 표시"는 라이브 액티비티를 만들 때 다시 넣는다. 눌러도 아무 일이 없는 메뉴는 심사에서 반려될 수 있다 */}
              <MenuRow label="권한 관리" onPress={() => router.push("/my/permissions")} />
              <MenuRow label="앱 관리" onPress={() => router.push("/apps")} />
              {/* 통계 수집은 앱 안에서 쉽게 끌 수 있어야 한다 (App Store 심사 지침 5.1.1(ii), 처리방침 9항) */}
              {analyticsAvailable ? (
                <MenuRow
                  label="이용 통계 수집"
                  trailing={
                    <Toggle
                      value={collecting}
                      onChange={changeCollecting}
                      accessibilityLabel="이용 통계 수집"
                    />
                  }
                />
              ) : null}
            </MenuCard>
          </Animated.View>

          <Animated.View entering={enterStagger(3)}>
            <MenuCard title="서비스 정보">
              <MenuRow label="문의하기" onPress={inquire} />
              <MenuRow label="이용약관" onPress={() => router.push("/my/terms")} />
              <MenuRow label="개인정보처리방침" onPress={() => router.push("/my/privacy")} />
              <MenuRow label="버전정보" value={Constants.expoConfig?.version} />
            </MenuCard>
          </Animated.View>

          <Animated.View entering={enterStagger(4)}>
            <MenuCard title="계정 관리">
              <MenuRow label="로그아웃" onPress={() => setSigningOut(true)} />
              {/* 앱 안에서 탈퇴할 수 있어야 앱스토어 심사를 통과한다 (4.6.4) */}
              <MenuRow label="회원 탈퇴" onPress={() => setWithdrawing(true)} />
            </MenuCard>
          </Animated.View>
        </View>
      </ScrollView>

      <SignOutSheet visible={signingOut} onClose={() => setSigningOut(false)} />
      <WithdrawSheet visible={withdrawing} onClose={() => setWithdrawing(false)} />
      <Toast message={toast.message} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  scroll: { paddingBottom: TAB_BAR_HEIGHT + tokens.spacing[24] },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 17,
    paddingVertical: tokens.spacing[24],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  profileText: { flex: 1, gap: tokens.spacing[2] },
  content: {
    gap: tokens.spacing[16],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  wageCard: {
    paddingTop: tokens.spacing[20],
    paddingRight: tokens.spacing[16],
    paddingBottom: tokens.spacing[20],
    paddingLeft: tokens.spacing[20],
    borderRadius: tokens.radius[24],
    overflow: "hidden",
    backgroundColor: tokens.palette["common-white"],
    // Figma: 흰 카드 위에 #A18EFF를 18%에서 12%로 덮는다 (2E = 18%, 1F = 12%)
    experimental_backgroundImage: "linear-gradient(180deg, #A18EFF2E 0%, #A18EFF1F 100%)",
  },
  wageRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  wageText: { gap: tokens.spacing[8] },
  wageValue: { gap: tokens.spacing[4] },
});
