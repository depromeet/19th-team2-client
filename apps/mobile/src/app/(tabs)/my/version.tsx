import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DetailNav } from "@/components/DetailNav";

const appIcon = require("../../../../assets/images/icon.png");

/** 12 버전 정보 */
export default function VersionScreen() {
  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav title="버전 정보" />
      <View style={styles.container}>
        <View style={styles.row}>
          <Image source={appIcon} style={styles.icon} accessibilityIgnoresInvertColors />
          <View style={styles.text}>
            <Text variant="title5_b_16" color="common-white">
              Pauz
            </Text>
            <Text variant="caption2_r_12" color="gray-200">
              {Constants.expoConfig?.version ?? "-"}
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  container: { padding: tokens.spacing[20] },
  row: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[16] },
  icon: {
    width: 58,
    height: 58,
    borderRadius: tokens.radius[12],
    backgroundColor: tokens.palette["common-white"],
  },
  text: { gap: tokens.spacing[2] },
});
