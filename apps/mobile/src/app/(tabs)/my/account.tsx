import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DetailNav } from "@/components/DetailNav";
import { MenuCard, MenuRow } from "@/components/MenuCard";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { useAccountSummary } from "@/features/my/accountSummary";
import { ProfileAvatar } from "@/features/my/ProfileAvatar";
import { SignOutSheet } from "@/features/my/SignOutSheet";
import { WithdrawSheet } from "@/features/my/WithdrawSheet";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 06 계정 관리 */
export default function AccountScreen() {
  const { nickname } = useSettings();
  const { provider, together } = useAccountSummary();
  const [signingOut, setSigningOut] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav title="계정 관리" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profile}>
          <ProfileAvatar />
          <View style={styles.profileText}>
            <Text variant="sub2_m_20" color="gray-700" align="center">
              {nickname}
            </Text>
            {together && (
              <Text variant="body3_r_14" color="gray-500" align="center">
                {together}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.cards}>
          <MenuCard>
            <MenuRow label="프로필 설정" onPress={() => router.push("/my/nickname")} />
            {provider && <MenuRow label="연결된 계정" value={provider} />}
          </MenuCard>
          <MenuCard>
            <MenuRow label="로그아웃" onPress={() => setSigningOut(true)} />
            <MenuRow label="회원 탈퇴" onPress={() => setWithdrawing(true)} />
          </MenuCard>
        </View>
      </ScrollView>
      <SignOutSheet visible={signingOut} onClose={() => setSigningOut(false)} />
      <WithdrawSheet visible={withdrawing} onClose={() => setWithdrawing(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  scroll: { paddingBottom: TAB_BAR_HEIGHT + tokens.spacing[24] },
  profile: { alignItems: "center", gap: tokens.spacing[16], padding: tokens.spacing[20] },
  profileText: { alignSelf: "stretch", gap: tokens.spacing[4] },
  cards: { gap: tokens.spacing[16], paddingHorizontal: tokens.spacing["side-margin"] },
});
