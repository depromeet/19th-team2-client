import { tokens } from "@team2/shared";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, AppState, StyleSheet, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { Dialog } from "@/components/Dialog";
import { PageHeading } from "@/components/PageHeading";
import { PermissionCard } from "@/components/PermissionCard";
import { Screen } from "@/components/Screen";
import { track } from "@/features/analytics/analytics";
import { permissionInfo } from "@/features/my/permissions";
import { OnboardingHeader } from "@/features/onboarding/OnboardingHeader";
import { rememberStep } from "@/features/onboarding/onboardingState";
import { postponeAccess } from "@/features/screen-time/access";
import {
  getAuthorization,
  requestAuthorization,
  screenTimeMode,
} from "@/features/screen-time/screenTime";

type Status = "idle" | "granted" | "denied";

// 목업(Expo Go)에서는 스크린타임 권한이 없어, OS 팝업을 Alert로 흉내 낸다.
const askOs = (title: string, message: string) =>
  new Promise<boolean>((resolve) =>
    Alert.alert(title, message, [
      { text: "허용 안함", style: "cancel", onPress: () => resolve(false) },
      { text: "허용", onPress: () => resolve(true) },
    ]),
  );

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

/**
 * 0.2 권한 설정. "다음"을 누를 때마다 사용 시간 접근(필수) → 알림(선택) 순서로 묻고, 둘 다 정해지면 넘어간다.
 * 알림은 선택이라 거부해도 막지 않는다.
 * 사용 시간 접근도 "나중에"로 미룰 수 있다. 그러면 앱 선택을 건너뛰고, 홈에서 다시 허용할 수 있다.
 */
export default function PermissionsScreen() {
  const [screenTime, setScreenTime] = useState<Status>(() => (mock ? "idle" : screenTimeStatus()));
  const [notification, setNotification] = useState<Status>("idle");
  const [denied, setDenied] = useState(false);
  const [postponed, setPostponed] = useState(false);
  // Android 설정 화면으로 보냈는지. 허용하지 않고 돌아오면 안내한다
  const sentToSettings = useRef(false);

  // 0.2.1 시스템 설정에서 돌아오면 실제 권한 상태를 다시 확인한다 (Android 사용 정보 접근은 설정에서만 켤 수 있다)
  useEffect(() => {
    if (mock) return;
    const refresh = () => {
      setScreenTime(screenTimeStatus());
      // 방금 앱에서 거부한 것을 "아직 정하지 않음"으로 되돌리면 같은 팝업을 또 띄우게 된다
      notificationStatus().then((next) =>
        setNotification((prev) => (next === "idle" ? prev : next)),
      );
    };
    refresh();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      refresh();
      if (sentToSettings.current) {
        const granted = screenTimeStatus() === "granted";
        track("permission_result", {
          permission_type: "screen_time",
          result: granted ? "granted" : "denied",
        });
        if (!granted) setDenied(true);
      }
      sentToSettings.current = false;
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    rememberStep("/permissions");
  }, []);

  const requestScreenTime = async () => {
    setDenied(false);
    if (mock) {
      const ok = await askOs(
        "‘Pauz’이(가) 스크린 타임에 접근하려고 합니다.",
        "앱 사용 시간을 확인하고 모니터링하기 위해 스크린 타임 접근 권한이 필요합니다.",
      );
      setScreenTime(ok ? "granted" : "denied");
      setDenied(!ok);
      return;
    }
    sentToSettings.current = screenTimeMode === "android";
    const auth = await requestAuthorization();
    setScreenTime(auth === "granted" ? "granted" : auth === "denied" ? "denied" : "idle");
    // Android는 설정 화면이 열려 있어 결과를 아직 모른다. 돌아오면 위 effect가 갱신한다
    if (screenTimeMode !== "ios") return;
    track("permission_result", {
      permission_type: "screen_time",
      result: auth === "granted" ? "granted" : "denied",
    });
    if (auth !== "granted") setDenied(true);
  };

  const requestNotification = async () => {
    const ok = mock
      ? await askOs(
          "‘Pauz’에서 알림을 보내고자 합니다.",
          "앱 사용 시간 및 미션에 대한 알림을 받을 수 있습니다.",
        )
      : (await Notifications.requestPermissionsAsync()).status === "granted";
    setNotification(ok ? "granted" : "denied");
    track("permission_result", {
      permission_type: "notification",
      result: ok ? "granted" : "denied",
    });
  };

  const next = () => {
    track("button_click", { button_name: "next" });
    if (screenTime !== "granted" && !postponed) requestScreenTime();
    else if (notification === "idle") requestNotification();
    // 권한이 없으면 앱을 골라도 시간을 잴 수 없어 바로 시급으로 간다
    else router.push(screenTime === "granted" ? "/select-apps" : "/hourly-wage");
  };

  const postpone = () => {
    track("button_click", { modal_name: "screen_time_required", button_name: "later" });
    postponeAccess();
    setPostponed(true);
    setDenied(false);
  };

  return (
    <Screen
      header={<OnboardingHeader step={0} previous="/login" />}
      footer={<ActionButton label="다음" onPress={next} />}
    >
      <PageHeading
        title="필요한 권한을 허용해 주세요"
        description="사용 시간 확인과 알림을 위한 권한이 필요해요"
      />
      <View style={styles.cards}>
        <PermissionCard {...permissionInfo.screenTime} granted={screenTime === "granted"} />
        <PermissionCard {...permissionInfo.notifications} granted={notification === "granted"} />
      </View>

      <Dialog
        visible={denied}
        onDismiss={() => setDenied(false)}
        title="사용 시간 접근 권한이 필요해요"
        description={"앱 사용 시간을 확인하려면\n스크린타임 권한을 허용해 주세요."}
        actions={
          <>
            <ActionButton label="나중에" type="alpha" flex onPress={postpone} />
            <ActionButton
              label="허용하기"
              flex
              onPress={() => {
                track("button_click", { modal_name: "screen_time_required", button_name: "allow" });
                requestScreenTime();
              }}
            />
          </>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cards: { marginTop: tokens.spacing[32], gap: tokens.spacing[12] },
});
