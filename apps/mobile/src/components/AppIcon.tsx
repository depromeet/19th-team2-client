import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { StyleSheet, View } from "react-native";
import type { MockApp } from "@/features/mock/data";

/** 스크린타임 연동 전까지 실제 앱 아이콘 대신 색 + 첫 글자로 보여 준다 */
export function AppIcon({
  app,
  size = 40,
}: {
  app: Pick<MockApp, "name" | "iconColor"> | undefined;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.icon,
        {
          width: size,
          height: size,
          borderRadius: size * 0.28,
          backgroundColor: app?.iconColor ?? tokens.color["bg-surface-secondary"],
        },
      ]}
    >
      {app ? (
        <Text variant={size >= 34 ? "sub2_b_15" : "caption2_b_12"} color="fg-inverse-primary">
          {app.name.slice(0, 1)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { alignItems: "center", justifyContent: "center" },
});
