import { tokens } from "@team2/shared";
import { Icon, type IconName, Text } from "@team2/ui";
import { StyleSheet, View } from "react-native";
import { CheckCircle } from "@/components/CheckCircle";

type PermissionCardProps = {
  icon: IconName;
  title: string;
  description: string;
  granted: boolean;
};

/** Figma Card_권한 허용: 온보딩 권한 안내와 마이 > 권한 관리가 함께 쓴다 */
export function PermissionCard({ icon, title, description, granted }: PermissionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Icon name={icon} color="gray-50" />
      </View>
      <View style={styles.text}>
        <Text variant="body1_m_16" color="common-white">
          {title}
        </Text>
        <Text variant="caption2_r_12" color="white-alpha-600">
          {description}
        </Text>
      </View>
      <CheckCircle checked={granted} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-800"],
  },
  iconBox: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius[8],
    borderWidth: 0.5,
    borderColor: tokens.palette["white-alpha-50"],
    backgroundColor: tokens.palette["white-alpha-100"],
  },
  text: { flex: 1, gap: tokens.spacing[2] },
});
