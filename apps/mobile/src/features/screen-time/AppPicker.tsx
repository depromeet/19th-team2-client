import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import type DeviceActivity from "react-native-device-activity";
import { AppPickerSheet } from "@/components/AppPickerSheet";
import { allApps } from "@/features/mock/data";
import {
  appsFromSelection,
  getInstalledApps,
  screenTimeMode,
} from "@/features/screen-time/screenTime";
import type { TrackedApp } from "@/features/screen-time/types";

type AppPickerProps = {
  visible: boolean;
  /** 이미 고른 앱 (목록에서 빼거나, iOS에서는 다시 고르면 무시한다) */
  picked: TrackedApp[];
  /** 새로 고른 앱. iOS는 한 번에 여러 개를 고를 수 있다 */
  onPick: (apps: TrackedApp[]) => void;
  onClose: () => void;
};

/** 관리할 앱 고르기 (0.4.1, 3.3.2.1). iOS는 시스템 선택 화면, 그 밖에는 앱 목록 시트 */
export function AppPicker(props: AppPickerProps) {
  return screenTimeMode === "ios" ? <IosAppPicker {...props} /> : <ListAppPicker {...props} />;
}

function ListAppPicker({ visible, picked, onPick, onClose }: AppPickerProps) {
  const [installed, setInstalled] = useState<TrackedApp[] | null>(
    screenTimeMode === "mock" ? allApps : null,
  );

  // 시트가 열린 뒤 목록이 뒤늦게 차오르지 않도록, 앱 선택 버튼이 있는 화면에 들어오면 미리 읽어 둔다
  useEffect(() => {
    if (installed) return;
    getInstalledApps()
      .then((apps) => {
        // 아이콘 파일도 미리 메모리에 올려 두어, 시트를 열 때 아이콘이 하나씩 늦게 뜨지 않게 한다
        const icons = apps.flatMap((app) => (typeof app.icon === "string" ? [app.icon] : []));
        Image.prefetch(icons, "memory-disk").catch(() => {});
        setInstalled(apps);
      })
      .catch(() => setInstalled([]));
  }, [installed]);

  const pickedIds = new Set(picked.map((app) => app.id));
  return (
    <AppPickerSheet
      visible={visible}
      loading={installed === null}
      apps={(installed ?? []).filter((app) => !pickedIds.has(app.id))}
      onClose={onClose}
      onPick={(app) => onPick([app])}
    />
  );
}

type SelectionSheetProps = Parameters<typeof DeviceActivity.DeviceActivitySelectionSheetView>[0];

// Expo Go에서 불러오면 네이티브 뷰가 없어 죽으므로 iOS 스크린타임이 있을 때만 불러온다
const SelectionSheet: ((props: SelectionSheetProps) => React.ReactNode) | null =
  screenTimeMode === "ios"
    ? require("react-native-device-activity").DeviceActivitySelectionSheetView
    : null;

function IosAppPicker({ visible, picked, onPick, onClose }: AppPickerProps) {
  const selection = useRef<string | null>(null);
  if (!visible || !SelectionSheet) return null;

  const dismiss = () => {
    const chosen = selection.current;
    selection.current = null;
    // 같은 앱은 같은 값으로 나뉘므로, 이미 고른 앱은 문자열로 걸러낸다
    const known = new Set(picked.map((app) => app.selection));
    const apps = chosen ? appsFromSelection(chosen).filter((app) => !known.has(app.selection)) : [];
    if (apps.length > 0) onPick(apps);
    onClose();
  };

  return (
    // 시스템 시트를 띄우는 보이지 않는 기준점
    <SelectionSheet
      style={{ width: 1, height: 1, position: "absolute" }}
      familyActivitySelection={null}
      onSelectionChange={(event) => {
        selection.current = event.nativeEvent.familyActivitySelection;
      }}
      onDismissRequest={dismiss}
    />
  );
}
