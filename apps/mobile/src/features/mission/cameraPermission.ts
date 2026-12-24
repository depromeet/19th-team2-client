import { Camera } from "expo-camera";

/** denied: 방금 뜬 시스템 팝업에서 거부했다. blocked: 이미 거부한 상태라 설정에서 켜야 한다 */
export type CameraAccess = "granted" | "denied" | "blocked";

/** 브이하기를 시작하기 직전에 카메라 권한을 확인한다. 아직 묻지 않았으면 시스템 팝업을 띄운다 (2.2.3.5) */
export async function ensureCamera(): Promise<CameraAccess> {
  const current = await Camera.getCameraPermissionsAsync();
  if (current.granted) return "granted";
  if (current.status === "denied") return "blocked";
  return (await Camera.requestCameraPermissionsAsync()).granted ? "granted" : "denied";
}
