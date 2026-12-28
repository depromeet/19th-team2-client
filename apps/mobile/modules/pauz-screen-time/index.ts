import { requireNativeView, requireOptionalNativeModule } from "expo";
import type { ComponentType } from "react";
import { Platform, type StyleProp, type ViewStyle } from "react-native";

export type InstalledApp = { id: string; name: string; icon: string };

/** 네이티브가 보낸 미션 알림. 어떤 앱이었는지는 담지 않는다 */
export type SentNotification = { id: string; intervalMinutes: number };

type PauzScreenTimeModule = {
  // Android
  hasUsageAccess(): boolean;
  openUsageAccessSettings(): void;
  getInstalledApps(): Promise<InstalledApp[]>;
  getUsageMinutes(ids: string[], froms: number[]): Record<string, number>;
  startMonitoring(configJson: string): void;
  stopMonitoring(): void;
  takeSentNotifications(): SentNotification[];
  // iOS
  splitSelection(selection: string): string[];
};

/** 개발 빌드에만 있다. Expo Go에서는 null이라 목업으로 동작한다 */
export const PauzScreenTime = requireOptionalNativeModule<PauzScreenTimeModule>("PauzScreenTime");

export type AppLabelProps = {
  /** react-native-device-activity 형식의 앱 하나짜리 선택 */
  selection: string;
  mode: "icon" | "title";
  size: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

/** iOS 전용. 앱 이름·아이콘을 시스템이 그린다 */
export const AppLabel: ComponentType<AppLabelProps> | null =
  Platform.OS === "ios" && PauzScreenTime ? requireNativeView("PauzScreenTime") : null;
