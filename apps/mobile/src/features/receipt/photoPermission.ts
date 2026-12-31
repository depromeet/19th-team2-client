import { getPermissionsAsync, requestPermissionsAsync } from "expo-media-library";
import { Platform } from "react-native";

export type PhotoPermission = "granted" | "denied" | "undetermined";

const toStatus = ({ granted, status }: { granted: boolean; status: string }): PhotoPermission =>
  granted ? "granted" : status === "denied" ? "denied" : "undetermined";

/** 사진 추가 권한. 사진을 읽지 않으므로 "추가만" 묻는다. iOS에만 있는 권한이다 */
export async function photoPermission(): Promise<PhotoPermission> {
  if (Platform.OS !== "ios") return "granted";
  return toStatus(await getPermissionsAsync(true));
}

export async function requestPhotoPermission(): Promise<PhotoPermission> {
  return toStatus(await requestPermissionsAsync(true, []));
}
