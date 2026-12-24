import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import type { TrackedApp } from "@/features/screen-time/types";
import { AppLabel } from "@/modules/pauz-screen-time";

/**
 * 앱 아이콘.
 * - iOS 스크린타임: 앱이 아이콘을 읽을 수 없어 시스템 Label이 그린다
 * - Android: 설치된 앱 아이콘 파일
 * - 목업: Figma 아이콘, 없으면 색 + 첫 글자
 */
export function AppIcon({
  app,
  size = 40,
}: {
  app: Pick<TrackedApp, "name" | "iconColor" | "icon" | "selection"> | undefined;
  size?: number;
}) {
  const radius = tokens.radius[4];
  if (app?.selection && AppLabel) {
    return (
      <AppLabel
        selection={app.selection}
        mode="icon"
        size={size}
        style={{ width: size, height: size }}
      />
    );
  }
  if (app?.icon) {
    return (
      <Image
        source={typeof app.icon === "string" ? { uri: app.icon } : app.icon}
        style={{ width: size, height: size, borderRadius: radius }}
        contentFit="contain"
        // 기기에서 읽은 아이콘 파일은 늦게 뜰 수 있어 살짝 나타나게 한다. 앱에 든 이미지는 바로 보인다
        transition={typeof app.icon === "string" ? 120 : 0}
        accessibilityLabel={app.name}
      />
    );
  }
  return (
    <View
      style={[
        styles.icon,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: app?.iconColor ?? tokens.color["bg-surface-secondary"],
        },
      ]}
    >
      {app?.name ? (
        <Text variant={size >= 34 ? "sub4_b_14" : "caption1_m_12"} color="fg-inverse-primary">
          {app.name.slice(0, 1)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { alignItems: "center", justifyContent: "center" },
});
