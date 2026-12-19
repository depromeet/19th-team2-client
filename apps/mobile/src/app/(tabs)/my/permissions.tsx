import { tokens } from "@team2/shared";
import { Icon, type IconName, Text } from "@team2/ui";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { CheckCircle } from "@/components/CheckCircle";
import { DetailNav } from "@/components/DetailNav";
import { enterStagger } from "@/components/motion";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { openPermissionSettings, type Permission, usePermissions } from "@/features/my/permissions";

// 시안은 만보기에도 벨 아이콘을 쓴다
const icons: Record<Permission["id"], IconName> = {
  screenTime: "alarm-solid",
  notifications: "bell-fill",
  motion: "bell-fill",
};

/** 06 권한 관리. 누르면 시스템 설정의 앱 권한 화면으로 보낸다 */
export default function PermissionsScreen() {
  const { permissions } = usePermissions();
  const groups = [
    { title: "필수", items: permissions.filter((p) => p.required) },
    { title: "선택", items: permissions.filter((p) => !p.required) },
  ];

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav title="권한 관리" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.heading}>
          <Text variant="title2_b_24" color="common-white">
            {"Pauz에서 필요한\n권한 목록이에요"}
          </Text>
          <Text variant="body2_r_16" color="gray-300">
            {"사용 시간을 확인하고 적절한 순간에\n잠시 쉬어갈 수 있도록 알려드려요."}
          </Text>
        </View>
        {groups.map((group, g) => (
          <Animated.View key={group.title} entering={enterStagger(g)} style={styles.group}>
            <Text variant="body1_m_16" color="gray-200">
              {group.title}
            </Text>
            {group.items.map((p) => (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={`${p.title}, ${p.granted ? "허용됨" : "허용 안 됨"}`}
                accessibilityHint="설정 앱에서 바꿀 수 있어요"
                onPress={() => openPermissionSettings(p.id)}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              >
                <View style={styles.iconBox}>
                  <Icon name={icons[p.id]} color="common-white" />
                </View>
                <View style={styles.text}>
                  <Text variant="body1_m_16" color="common-white">
                    {p.title}
                  </Text>
                  <Text variant="caption2_r_12" color="gray-300">
                    {p.description}
                  </Text>
                </View>
                <CheckCircle checked={p.granted} />
              </Pressable>
            ))}
          </Animated.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  container: {
    gap: tokens.spacing[24],
    paddingTop: tokens.spacing[20],
    paddingHorizontal: tokens.spacing["side-margin"],
    paddingBottom: TAB_BAR_HEIGHT + tokens.spacing[24],
  },
  heading: { gap: tokens.spacing[8] },
  group: { gap: tokens.spacing[12] },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[12],
    padding: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    backgroundColor: tokens.palette["gray-700"],
  },
  pressed: { backgroundColor: tokens.palette["gray-800"] },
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
