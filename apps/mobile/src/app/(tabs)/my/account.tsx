import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DetailNav } from "@/components/DetailNav";
import { MenuCard, MenuRow } from "@/components/MenuCard";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { signOut } from "@/features/auth/session";
import { profile } from "@/features/mock/data";
import { ProfileAvatar } from "@/features/my/ProfileAvatar";
import { WithdrawSheet } from "@/features/my/WithdrawSheet";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 06 계정 관리 */
export default function AccountScreen() {
  const { nickname } = useSettings();
  const [withdrawing, setWithdrawing] = useState(false);

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav title="계정 관리" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profile}>
          <ProfileAvatar />
          <View style={styles.profileText}>
            <Text variant="title3_b_20" color="common-white" align="center">
              {nickname}
            </Text>
            <Text variant="caption2_r_12" color="gray-300" align="center">
              {`함께한 지 ${profile.daysTogether}일째`}
            </Text>
          </View>
        </View>
        <View style={styles.cards}>
          <MenuCard>
            <MenuRow label="닉네임" value={nickname} onPress={() => router.push("/my/nickname")} />
            <MenuRow label="연결된 계정" value={profile.provider} />
          </MenuCard>
          <MenuCard title="계정">
            <MenuRow
              label="로그아웃"
              onPress={() =>
                signOut()
                  .catch(() => {})
                  .finally(() => router.replace("/login"))
              }
            />
            <MenuRow label="회원 탈퇴" onPress={() => setWithdrawing(true)} />
          </MenuCard>
        </View>
      </ScrollView>
      <WithdrawSheet visible={withdrawing} onClose={() => setWithdrawing(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  scroll: { paddingBottom: TAB_BAR_HEIGHT + tokens.spacing[24] },
  profile: { alignItems: "center", gap: tokens.spacing[16], padding: tokens.spacing[20] },
  profileText: { alignSelf: "stretch", gap: tokens.spacing[4] },
  cards: { gap: tokens.spacing[16], paddingHorizontal: tokens.spacing["side-margin"] },
});
