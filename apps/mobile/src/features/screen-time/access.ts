import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { track } from "@/features/analytics/analytics";
import {
  getAuthorization,
  requestAuthorization,
  screenTimeMode,
} from "@/features/screen-time/screenTime";

/** iOS는 앱을 켠 직후 잠깐 "아직 묻지 않음"으로 읽혀, 조금 뒤에 확인한다 */
const CHECK_DELAY_MS = 800;

// 안내 창과 홈이 같은 값을 보고 함께 바뀌도록 한 곳에 둔다. null은 아직 확인하기 전이다
let allowed: boolean | null = screenTimeMode === "mock" ? true : null;
// 권한 안내를 "나중에"로 닫았으면 앱을 다시 켤 때까지 또 띄우지 않는다
let postponed = false;
// Android 설정 화면으로 보냈는지. 돌아와서 확인한 결과를 한 번만 기록한다
let waitingResult = false;
const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of listeners) listener();
};

const check = () => {
  if (screenTimeMode === "mock") return;
  allowed = getAuthorization() === "granted";
  notify();
};

const trackResult = () =>
  track("permission_result", {
    permission_type: "screen_time",
    result: allowed ? "granted" : "denied",
  });

export function postponeAccess() {
  postponed = true;
  notify();
}

/** 권한을 요청하고 허용됐는지 돌려준다. Android는 설정 화면이 열려 결과를 앱으로 돌아온 뒤에 안다 */
export async function requestAccess(): Promise<boolean> {
  if (screenTimeMode === "mock") return true;
  await requestAuthorization();
  check();
  if (screenTimeMode === "ios") trackResult();
  else waitingResult = true;
  return allowed === true;
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** 사용 시간 접근 권한 상태. 시스템 설정에서 돌아오면 다시 읽는다 */
export function useScreenTimeAccess() {
  useEffect(() => {
    let timer = setTimeout(check, CHECK_DELAY_MS);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        check();
        if (waitingResult) trackResult();
        waitingResult = false;
      }, CHECK_DELAY_MS);
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);
  return {
    allowed: useSyncExternalStore(subscribe, () => allowed),
    postponed: useSyncExternalStore(subscribe, () => postponed),
  };
}
