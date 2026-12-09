import { tokens } from "@team2/shared";
import { Button, Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { Dialog } from "@/components/Dialog";
import { enterStagger } from "@/components/motion";
import { Screen } from "@/components/Screen";

type Status = "idle" | "granted" | "denied";

// 실제 스크린타임·알림 권한 요청은 네이티브 연동 전이라, OS 팝업을 Alert로 흉내 낸다.
const askOs = (title: string, message: string, deny: string, allow: string) =>
  new Promise<boolean>((resolve) =>
    Alert.alert(title, message, [
      { text: deny, style: "cancel", onPress: () => resolve(false) },
      { text: allow, onPress: () => resolve(true) },
    ]),
  );

/** 0.3 권한 설정: 스크린타임(필수) → 알림(선택) */
export default function PermissionsScreen() {
  const [screenTime, setScreenTime] = useState<Status>("idle");
  const [notification, setNotification] = useState<Status>("idle");
  const [modal, setModal] = useState<"screenTime" | "notification" | null>(null);

  const requestScreenTime = async () => {
    setModal(null);
    const ok = await askOs(
      "'LOGO'이(가) 스크린 타임에 접근하려고 합니다",
      "허용하면 이 앱이 사용자의 활동 데이터를 보고, 콘텐츠를 제한하며, 앱 및 웹사이트 사용을 제한할 수 있습니다.",
      "허용 안 함",
      "허용",
    );
    setScreenTime(ok ? "granted" : "denied");
    if (!ok) setModal("screenTime");
  };

  const requestNotification = async () => {
    const ok = await askOs(
      "'LOGO'에서 알림을 보내고자 합니다",
      "경고, 사운드 및 아이콘 배지가 알림에 포함될 수 있습니다.",
      "허용 안 함",
      "허용",
    );
    setNotification(ok ? "granted" : "denied");
    if (ok) router.replace("/select-apps");
    else setModal("notification");
  };

  const next = () => (screenTime === "granted" ? requestNotification() : requestScreenTime());

  return (
    <Screen footer={<Button label="다음" onPress={next} />}>
      <View style={styles.heading}>
        <Text variant="title1_b_28">{"시간을 재려면\n권한이 필요해요"}</Text>
        <Text variant="body5_r_15" color="fg-neutral-tertiary">
          {"권한은 시간을 재고\n미션을 보내는 데만 써요"}
        </Text>
      </View>
      <View style={styles.cards}>
        <Animated.View entering={enterStagger(0)}>
          <PermissionCard
            icon="clock"
            title="사용 시간 접근 (필수)"
            description="관리할 앱을 얼마나 썼는지 재요"
            status={screenTime}
          />
        </Animated.View>
        <Animated.View entering={enterStagger(1)}>
          <PermissionCard
            icon="bell"
            title="알림 (선택)"
            description="미션과 사용 시간 알림을 보내요"
            status={notification}
          />
        </Animated.View>
      </View>

      <Dialog
        visible={modal === "screenTime"}
        onDismiss={() => setModal(null)}
        icon={<Icon name="clock" size={24} />}
        title={"스크린타임 권한을\n아직 허용하지 않았어요"}
        description={"LOGO는 이 권한이 있어야\n사용 시간을 잴 수 있어요."}
        // 권한 없이는 사용 시간을 잴 수 없어 다음 단계로 넘어가는 선택지를 두지 않는다 (0.3.3).
        actions={<Button label="권한 허용하기" onPress={requestScreenTime} />}
      />
      <Dialog
        visible={modal === "notification"}
        onDismiss={() => setModal(null)}
        icon={<Icon name="bell" size={24} />}
        title={"알림 없이\n시작할까요?"}
        description={
          "미션 · 사용 시간 알림을 받을 수 없어요.\n마이 > 알림 설정에서 언제든 켤 수 있어요."
        }
        actions={
          <>
            <Button label="설정에서 알림 켜기" onPress={requestNotification} />
            <Button
              label="나중에 하기"
              variant="secondary"
              onPress={() => {
                setModal(null);
                router.replace("/select-apps");
              }}
            />
          </>
        }
      />
    </Screen>
  );
}

function PermissionCard({
  icon,
  title,
  description,
  status,
}: {
  icon: "clock" | "bell";
  title: string;
  description: string;
  status: Status;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardIcon}>
        <Icon name={icon} size={20} />
      </View>
      <View style={styles.cardTexts}>
        <Text variant="body3_m_14">{title}</Text>
        <Text variant="caption6_r_12" color="fg-neutral-secondary">
          {description}
        </Text>
      </View>
      {status === "granted" ? (
        <Animated.View
          entering={ZoomIn.springify().damping(12)}
          style={styles.granted}
          accessibilityLabel="허용됨"
        >
          <Icon name="check" size={14} color="fg-inverse-primary" />
        </Animated.View>
      ) : status === "denied" ? (
        <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.denied}>
          <Text variant="caption2_b_12" color="fg-inverse-primary">
            허용 안 됨
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: tokens.spacing[48], gap: tokens.spacing[8] },
  cards: { marginTop: tokens.spacing[48], gap: tokens.spacing[10] },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-surface-secondary"],
    alignItems: "center",
    justifyContent: "center",
  },
  cardTexts: { flex: 1, gap: tokens.spacing[2] },
  granted: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["fg-neutral-primary"],
    alignItems: "center",
    justifyContent: "center",
  },
  denied: {
    paddingHorizontal: tokens.spacing[8],
    paddingVertical: tokens.spacing[4],
    borderRadius: tokens.radius[8],
    backgroundColor: tokens.color["fg-neutral-primary"],
  },
});
