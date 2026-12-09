import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PlaceholderScreenProps = {
  title: string;
  /** 노션 개발 관리표의 기능 번호 (예: "0.1.2") */
  specId: string;
  children?: ReactNode;
};

export function PlaceholderScreen({ title, specId, children }: PlaceholderScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text variant="caption2_r_12" color="fg-neutral-tertiary">
          {specId}
        </Text>
        <Text variant="title2_b_24">{title}</Text>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: tokens.color["bg-neutral-primary"] },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacing["content-gap"],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
});
