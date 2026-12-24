import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DetailNav } from "@/components/DetailNav";

type DocumentScreenProps = {
  title: string;
  /** 시행일. 아직 정해지지 않았으면 비운다 */
  effectiveDate?: string;
  body: string;
};

/** 3.4 이용약관·개인정보처리방침: 시행일 + 본문 */
export function DocumentScreen({ title, effectiveDate, body }: DocumentScreenProps) {
  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <DetailNav title={title} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {effectiveDate ? (
          <Text variant="body1_m_16" color="gray-700">
            {effectiveDate}
          </Text>
        ) : null}
        <Text variant="body3_r_14" color="gray-700">
          {body}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  scroll: {
    gap: tokens.spacing[32],
    paddingVertical: tokens.spacing[24],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
});
