import { tokens } from "@team2/shared";
import { useIsFocused } from "expo-router";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { MissionShell, useMissionStage } from "@/features/mission/MissionShell";
import { vPage } from "@/features/mission/missions/vPage";

// 카메라는 보안 출처(https)에서만 열린다. 실제로 접속하지는 않는 주소다
const BASE_URL = "https://localhost/";

/** 브이하기 (핸드오프 v.html): 전면 카메라에 브이를 3초 유지하면 끝난다. 권한은 들어오기 전에 확인한다 */
export default function VScreen() {
  return (
    <MissionShell type="v">
      <V />
    </MissionShell>
  );
}

function V() {
  const { done, complete, unavailable, navHeight } = useMissionStage();
  // 다른 화면에 가려지면 페이지를 내려 카메라를 끈다. 앱 밖으로 나갈 때는 페이지가 스스로 끈다
  const focused = useIsFocused();
  if (!focused && !done) return <View style={styles.root} />;

  return (
    <WebView
      source={{
        html: vPage.replace(":root {", `:root { --host-nav-height: ${navHeight}px;`),
        baseUrl: BASE_URL,
      }}
      originWhitelist={["*"]}
      onMessage={({ nativeEvent }) => {
        if (nativeEvent.data === "complete") complete();
        else if (nativeEvent.data === "unavailable") unavailable();
      }}
      onError={unavailable}
      // 앱 권한은 이미 받았으므로 WebView가 한 번 더 묻지 않게 한다
      mediaCapturePermissionGrantType="grant"
      mediaPlaybackRequiresUserAction={false}
      allowsInlineMediaPlayback
      scrollEnabled={false}
      style={styles.root}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-900"] },
});
