import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { StyleSheet, View } from "react-native";

/**
 * 온보딩 가운데 정렬 제목 + 설명 (Figma text).
 * 시안 제목은 흰색→primary/100 그라데이션이지만 RN 글자에는 그라데이션을 못 넣어 시작 색을 쓴다.
 */
export function OnboardingHeading({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.heading}>
      <Text variant="title2_b_24" color="common-white" align="center">
        {title}
      </Text>
      <Text variant="body2_r_16" color="gray-300" align="center">
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ heading: { gap: tokens.spacing[8] } });
