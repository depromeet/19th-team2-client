import { tokens } from "@team2/shared";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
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
        <Text style={styles.specId}>{specId}</Text>
        <Text style={styles.title}>{title}</Text>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: tokens.color.background },
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 16 },
  specId: { color: tokens.color["muted-foreground"] },
  title: { fontSize: 20, fontWeight: "700", color: tokens.color.foreground },
});
