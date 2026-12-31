import { ImageFormat, makeImageFromView } from "@shopify/react-native-skia";
import { File, Paths } from "expo-file-system";
import { Asset } from "expo-media-library";
import type { ComponentRef, RefObject } from "react";
import { findNodeHandle, Platform, type View } from "react-native";
import { photoPermission, requestPhotoPermission } from "@/features/receipt/photoPermission";

/** blocked: 이미 거부한 상태라 설정에서 켜야 한다. unsupported: 이미지를 저장할 수 없는 OS 버전 */
export type SaveResult = "saved" | "failed" | "denied" | "blocked" | "unsupported";

const ANDROID_10 = 29;

/** 저장해도 되는지 확인한다. 아직 묻지 않았으면 시스템 팝업을 띄운다 */
async function ensurePermission(): Promise<Exclude<SaveResult, "saved" | "failed"> | "granted"> {
  if (Platform.OS === "android") {
    if (Platform.Version < ANDROID_10) return "unsupported";
    // expo-media-library는 Android 10에서만 예전 방식으로 저장해서 쓰기 권한을 요구한다. 11부터는 권한이 필요 없다
    if (Platform.Version > ANDROID_10) return "granted";
    return (await requestPhotoPermission()) === "granted" ? "granted" : "denied";
  }
  const current = await photoPermission();
  if (current === "granted") return "granted";
  if (current === "denied") return "blocked";
  return (await requestPhotoPermission()) === "granted" ? "granted" : "denied";
}

/** 영수증 뷰를 PNG로 떠서 사진 앱에 넣는다. 사진을 읽을 권한 없이 추가만 한다 */
export async function saveReceipt(
  view: RefObject<ComponentRef<typeof View> | null>,
): Promise<SaveResult> {
  let file: File | undefined;
  try {
    const permission = await ensurePermission();
    if (permission !== "granted") return permission;
    const image = await makeImageFromView({ current: findNodeHandle(view.current) ?? null });
    if (!image) return "failed";
    file = new File(Paths.cache, `pauz-receipt-${Date.now()}.png`);
    await file.write(image.encodeToBytes(ImageFormat.PNG));
    await Asset.create(file.uri);
    return "saved";
  } catch (error) {
    if (__DEV__) console.warn("[receipt] save", error);
    return "failed";
  } finally {
    if (file?.exists) file.delete();
  }
}
