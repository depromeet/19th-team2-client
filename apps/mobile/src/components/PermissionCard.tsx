import { tokens } from "@team2/shared";
import { Icon, type IconName, Text } from "@team2/ui";
import { StyleSheet, View } from "react-native";
import { CheckCircle } from "@/components/CheckCircle";

type PermissionCardProps = {
  icon: IconName;
  title: string;
  description: string;
  granted: boolean;
  /** 허용 안 된 항목에도 회색 체크를 보여 준다 (마이 > 권한 관리) */
  showDenied?: boolean;
};

/** Figma Card_권한 허용: 온보딩 권한 안내와 마이 > 권한 관리가 함께 쓴다 */
export function PermissionCard({
  icon,
  title,
  description,
  granted,
  showDenied = false,
}: PermissionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Icon name={icon} color="gray-600" />
      </View>
      <View style={styles.text}>
        <Text variant="body1_m_14" color="gray-700">
          {title}
        </Text>
        <Text variant="caption2_r_12" color="gray-400">
          {description}
        </Text>
      </View>
      {granted || showDenied ? <CheckCircle checked={granted} /> : null}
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
    backgroundColor: tokens.palette["common-white"],
  },
  iconBox: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius[8],
    borderWidth: 0.5,
    borderColor: tokens.palette["black-alpha-50"],
    backgroundColor: tokens.palette["gray-100"],
  },
  text: { flex: 1, gap: tokens.spacing[2] },
});
