import { tokens } from "@team2/shared";
import { Button, Icon, Text } from "@team2/ui";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, AppState, Linking, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { Dialog } from "@/components/Dialog";
import { enterStagger, fadeIn } from "@/components/motion";
import { Screen } from "@/components/Screen";
import { TopBar } from "@/components/TopBar";
import {
  getAuthorization,
  requestAuthorization,
  screenTimeMode,
} from "@/features/screen-time/screenTime";

type Status = "idle" | "granted" | "denied";

// 목업(Expo Go)에서는 스크린타임 권한이 없어, OS 팝업을 Alert로 흉내 낸다.
const askOs = (title: string, message: string, deny: string, allow: string) =>
  new Promise<boolean>((resolve) =>
    Alert.alert(title, message, [
      { text: deny, style: "cancel", onPress: () => resolve(false) },
      { text: allow, onPress: () => resolve(true) },
    ]),
  );

/** 0.3 권한 설정: 스크린타임(필수) → 알림(선택) */
const mock = screenTimeMode === "mock";

function screenTimeStatus(): Status {
  const auth = getAuthorization();
  return auth === "granted" ? "granted" : auth === "denied" ? "denied" : "idle";
}

async function notificationStatus(): Promise<Status> {
  const { status, canAskAgain } = await Notifications.getPermissionsAsync();
  if (status === "granted") return "granted";
  // Android 13+는 아직 묻지 않았어도 denied로 알려 준다. 다시 물을 수 있으면 아직 정하지 않은 것으로 본다
  return status === "denied" && !canAskAgain ? "denied" : "idle";
}

export default function PermissionsScreen() {
  const [screenTime, setScreenTime] = useState<Status>(() => (mock ? "idle" : screenTimeStatus()));
  const [notification, setNotification] = useState<Status>("idle");
  const [modal, setModal] = useState<"screenTime" | "notification" | null>(null);

  // 0.3.1 시스템 설정에서 돌아오면 실제 권한 상태를 다시 확인한다 (Android 사용 정보 접근은 설정에서만 켤 수 있다)
  useEffect(() => {
    if (mock) return;
    const refresh = () => {
      setScreenTime(screenTimeStatus());
      notificationStatus().then(setNotification);
    };
    refresh();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => subscription.remove();
  }, []);

  const requestScreenTime = async () => {
    setModal(null);
    if (mock) {
      const ok = await askOs(
        "'pauz'이(가) 스크린 타임에 접근하려고 합니다",
        "권한을 허용하면 앱 사용 데이터를 확인하고, 콘텐츠 및 앱 사용을 제한할 수 있어요.",
        "허용 안 함",
        "허용",
      );
      setScreenTime(ok ? "granted" : "denied");
      if (!ok) setModal("screenTime");
      return;
    }
    const auth = await requestAuthorization();
    setScreenTime(auth === "granted" ? "granted" : auth === "denied" ? "denied" : "idle");
    // Android는 설정 화면이 열려 있어 결과를 아직 모른다. 돌아오면 위 effect가 갱신한다
    if (screenTimeMode === "ios" && auth !== "granted") setModal("screenTime");
  };

  const requestNotification = async () => {
    if (mock) {
      const ok = await askOs(
        "'pauz'에서 알림을 보내고자 합니다",
        "권한을 허용하면 알림, 사운드 및 앱 아이콘 배지를 통해 안내를 받을 수 있어요.",
        "나중에 하기",
        "설정 바로 가기",
      );
      setNotification(ok ? "granted" : "denied");
      if (ok) router.replace("/select-apps");
      else setModal("notification");
      return;
    }
    // 이미 정한 권한은 다시 묻지 않는다 (0.3.1). 거부했으면 시스템 설정에서만 바꿀 수 있다
    const current = await Notifications.getPermissionsAsync();
    const { status } = current.canAskAgain
      ? await Notifications.requestPermissionsAsync()
      : current;
    const ok = status === "granted";
    setNotification(ok ? "granted" : "denied");
    if (ok) router.replace("/select-apps");
    else setModal("notification");
  };

  const openNotificationSettings = () => {
    setModal(null);
    Linking.openSettings();
  };

  const next = () => (screenTime === "granted" ? requestNotification() : requestScreenTime());

  return (
    <Screen
      background="bg-neutral-primary"
      header={<TopBar back />}
      footer={<Button label="다음" onPress={next} />}
    >
      <View style={styles.heading}>
        <Text variant="title2_b_24">{"시간을 재려면\n권한이 필요해요"}</Text>
        <Text variant="body2_r_14" color="fg-neutral-tertiary">
          {"사용 시간을 확인하고 적절한 순간에\n잠시 쉬어갈 수 있도록 알려드려요."}
        </Text>
      </View>
      <View style={styles.cards}>
        <Animated.View entering={enterStagger(0)}>
          <PermissionCard
            icon="clock"
            title="사용 시간 접근 (필수)"
            description="선택한 앱의 사용 시간을 확인해요."
            status={screenTime}
          />
        </Animated.View>
        <Animated.View entering={enterStagger(1)}>
          <PermissionCard
            icon="bell"
            title="알림 (선택)"
            description="사용 시간과 미션을 알림으로 안내해요."
            status={notification}
          />
        </Animated.View>
      </View>

      <Dialog
        visible={modal === "screenTime"}
        onDismiss={() => setModal(null)}
        icon={<Icon name="clock" size={24} />}
        title={"스크린타임 권한을\n아직 허용하지 않았어요"}
        description={"pauz는 이 권한이 있어야\n사용 시간을 잴 수 있어요."}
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
            <Button
              label="설정에서 알림 켜기"
              onPress={mock ? requestNotification : openNotificationSettings}
            />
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
      <Icon name={icon} size={20} color="fg-neutral-primary" />
      <View style={styles.cardTexts}>
        <Text variant="body1_m_14">{title}</Text>
        <Text variant="caption2_r_12" color="fg-neutral-secondary">
          {description}
        </Text>
      </View>
      {status === "granted" ? (
        <Animated.View entering={fadeIn()} style={styles.granted} accessibilityLabel="허용됨">
          <Icon name="check" size={14} color="fg-inverse-primary" />
        </Animated.View>
      ) : status === "denied" ? (
        <Animated.View entering={fadeIn()} style={styles.denied}>
          <Text variant="caption1_m_12" color="fg-inverse-primary">
            허용 안 됨
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: tokens.spacing[16], gap: tokens.spacing[8] },
  cards: { marginTop: tokens.spacing[24], gap: tokens.spacing[10] },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-70"],
  },
  cardTexts: { flex: 1, gap: tokens.spacing[2] },
  granted: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color["bg-brand-solid"],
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
