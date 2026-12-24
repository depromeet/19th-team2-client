import { type PaletteToken, tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { StyleSheet, View } from "react-native";

type PageHeadingProps = {
  title: string;
  description: string;
  descriptionColor?: PaletteToken;
};

/** 화면 맨 위 제목 + 설명 (Figma Maintext). 온보딩·마이·앱 관리가 함께 쓴다 */
export function PageHeading({
  title,
  description,
  descriptionColor = "gray-400",
}: PageHeadingProps) {
  return (
    <View style={styles.heading}>
      <Text variant="sub2_m_20" color="gray-700">
        {title}
      </Text>
      <Text variant="body2_r_14" color={descriptionColor}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ heading: { gap: tokens.spacing[6] } });
