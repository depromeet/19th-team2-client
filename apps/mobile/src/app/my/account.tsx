import { tokens } from "@team2/shared";
import { Button, Text } from "@team2/ui";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Card } from "@/components/Card";
import { Dialog } from "@/components/Dialog";
import { Row } from "@/components/ListRow";
import { Screen } from "@/components/Screen";
import { TopBar } from "@/components/TopBar";
import { profile } from "@/features/mock/data";

const profileImage = require("../../../assets/images/characters/profile.png");

/** 4.6 계정 관리 */
export default function AccountScreen() {
  const [confirmLeave, setConfirmLeave] = useState(false);
  const logout = () => router.replace("/login");

  return (
    <Screen header={<TopBar back title="계정 관리" centerTitle />} scroll>
      <View style={styles.profile}>
        <Image source={profileImage} style={styles.avatar} />
        <Text variant="title3_b_20">{profile.nickname}</Text>
        <Text variant="caption2_r_12" color="fg-neutral-tertiary">
          {`함께한 지 ${profile.daysTogether}일째`}
        </Text>
      </View>
      <Card style={styles.list}>
        <Row label="닉네임" value={profile.nickname} onPress={() => {}} />
        <Row label="연결된 계정" value={profile.provider} />
      </Card>
      <Card style={[styles.list, styles.gap]}>
        <Row label="로그아웃" onPress={logout} />
        {/* 앱 안에서 탈퇴할 수 있어야 앱스토어 심사를 통과한다 (4.6.4) */}
        <Row label="회원 탈퇴" onPress={() => setConfirmLeave(true)} />
      </Card>

      <Dialog
        visible={confirmLeave}
        onDismiss={() => setConfirmLeave(false)}
        title="정말 탈퇴할까요?"
        description="기록과 설정이 모두 지워져요"
        actions={
          <View style={styles.actions}>
            <Button label="취소" variant="secondary" flex onPress={() => setConfirmLeave(false)} />
            <Button label="탈퇴하기" flex onPress={logout} />
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: "center", gap: tokens.spacing[4], marginVertical: tokens.spacing[24] },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: tokens.radius.pill,
    marginBottom: tokens.spacing[8],
  },
  list: { paddingVertical: tokens.spacing[4], gap: 0 },
  gap: { marginTop: tokens.spacing[12] },
  actions: { flexDirection: "row", gap: tokens.spacing[8] },
});
