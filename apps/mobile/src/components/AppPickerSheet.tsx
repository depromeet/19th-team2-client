import { formatDuration, tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppIcon } from "@/components/AppIcon";
import { EASE_OUT } from "@/components/motion";
import type { MockApp } from "@/features/mock/data";
import type { TrackedApp } from "@/features/screen-time/types";

type AppPickerSheetProps = {
  visible: boolean;
  apps: TrackedApp[];
  onPick: (app: TrackedApp) => void;
  /** 설치된 앱 목록을 읽는 중 */
  loading?: boolean;
  onClose: () => void;
};

const todayMinutes = (app: TrackedApp) => (app as Partial<MockApp>).todayMinutes;

/**
 * 앱 목록에서 고르는 시트 (Android 설치 앱, 목업).
 * iOS는 앱 목록을 읽지 못해 시스템 앱 선택 화면(FamilyActivityPicker)을 쓴다 (features/screen-time/AppPicker).
 */
export function AppPickerSheet({ visible, apps, onPick, onClose, loading }: AppPickerSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      {visible ? (
        <Animated.View entering={FadeIn.duration(180)} style={styles.dim}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="닫기" />
          <Animated.View
            entering={SlideInDown.duration(260).easing(EASE_OUT)}
            style={[styles.sheet, { paddingBottom: insets.bottom + tokens.spacing[16] }]}
          >
            <View style={styles.handle} />
            <Text variant="title4_b_18">제한할 앱 선택</Text>
            <ScrollView style={styles.list}>
              {apps.length === 0 ? (
                <Text variant="body2_r_14" color="fg-neutral-tertiary">
                  {loading ? "앱 목록을 불러오고 있어요" : "추가할 수 있는 앱이 없어요"}
                </Text>
              ) : (
                apps.map((app) => (
                  <Pressable key={app.id} onPress={() => onPick(app)} style={styles.row}>
                    <AppIcon app={app} size={32} />
                    <View style={styles.flex}>
                      <Text variant="body1_m_14">{app.name}</Text>
                      {todayMinutes(app) !== undefined ? (
                        <Text variant="caption2_r_12" color="fg-neutral-tertiary">
                          {`오늘 ${formatDuration(todayMinutes(app) ?? 0)}`}
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </Animated.View>
        </Animated.View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dim: { flex: 1, justifyContent: "flex-end", backgroundColor: tokens.color["bg-dimmer"] },
  sheet: {
    maxHeight: "70%",
    paddingTop: tokens.spacing[8],
    paddingHorizontal: tokens.spacing["side-margin"],
    gap: tokens.spacing[16],
    borderTopLeftRadius: tokens.radius[24],
    borderTopRightRadius: tokens.radius[24],
    backgroundColor: tokens.color["bg-surface-primary"],
  },
  handle: {
    alignSelf: "center",
    width: 36,
    height: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.palette["gray-200"],
  },
  list: { flexGrow: 0 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    paddingVertical: tokens.spacing[10],
  },
});
