import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { DetailNav } from "@/components/DetailNav";
import { enterStagger } from "@/components/motion";
import { PermissionCard } from "@/components/PermissionCard";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { openPermissionSettings, usePermissions } from "@/features/my/permissions";

/** 06 권한 관리. 누르면 시스템 설정의 앱 권한 화면으로 보낸다 */
export default function PermissionsScreen() {
  const permissions = usePermissions();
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
            <Text variant="body1_m_16" color="gray-50">
              {group.title}
            </Text>
            {group.items.map((p) => (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={`${p.title}, ${p.granted ? "허용됨" : "허용 안 됨"}`}
                accessibilityHint="설정 앱에서 바꿀 수 있어요"
                onPress={() => openPermissionSettings(p.id)}
                style={({ pressed }) => pressed && styles.pressed}
              >
                <PermissionCard
                  icon={p.icon}
                  title={p.title}
                  description={p.description}
                  granted={p.granted}
                />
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
  pressed: { opacity: 0.7 },
});
