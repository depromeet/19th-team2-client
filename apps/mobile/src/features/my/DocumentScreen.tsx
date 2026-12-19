import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DetailNav } from "@/components/DetailNav";

type DocumentScreenProps = {
  navTitle: string;
  title: string;
  /** 본문 위 드롭다운 (시행일·언어) */
  selector: ReactNode;
  body: string;
};

/** 10 이용약관 · 11 개인정보처리방침: 큰 제목 + 드롭다운 + 본문 카드 */
export function DocumentScreen({ navTitle, title, selector, body }: DocumentScreenProps) {
  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <DetailNav title={navTitle} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.heading}>
          <Text variant="title2_b_24" color="common-white">
            {title}
          </Text>
        </View>
        <View style={styles.content}>
          {selector}
          <View style={styles.body}>
            <Text variant="body2_r_16" color="gray-100">
              {body}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  scroll: { paddingBottom: tokens.spacing[32] },
  heading: { padding: tokens.spacing[20] },
  content: { gap: tokens.spacing[16], paddingHorizontal: tokens.spacing["side-margin"] },
  body: {
    paddingVertical: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[20],
    borderRadius: tokens.radius[12],
    backgroundColor: tokens.palette["gray-700"],
  },
});
