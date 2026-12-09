import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import type { MockApp } from "@/features/mock/data";

/**
 * 앱 아이콘. Figma에 있는 아이콘은 그대로 쓰고, 없는 앱은 색 + 첫 글자로 대신한다.
 * 스크린타임 연동 후에는 시스템이 주는 앱 아이콘(Label)으로 바뀐다.
 */
export function AppIcon({
  app,
  size = 40,
}: {
  app: Pick<MockApp, "name" | "iconColor" | "icon"> | undefined;
  size?: number;
}) {
  const radius = size * 0.22;
  if (app?.icon) {
    return (
      <Image
        source={app.icon}
        style={{ width: size, height: size, borderRadius: radius }}
        contentFit="contain"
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
      {app ? (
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
