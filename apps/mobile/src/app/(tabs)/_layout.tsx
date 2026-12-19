import { tokens } from "@team2/shared";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { MissionNotification } from "@/components/MissionNotification";
import { TabBar } from "@/components/TabBar";
import { screenTimeMode } from "@/features/screen-time/screenTime";

export default function TabsLayout() {
  return (
    // 탭을 바꿀 때 두 화면이 서로 엇갈려 흐려지는데, 그 사이로 뒤 배경이 비친다. 흰 바탕이 번쩍이지 않게 화면과 같은 색을 깐다
    <View style={{ flex: 1, backgroundColor: tokens.palette["gray-1000"] }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          animation: "shift",
          sceneStyle: { backgroundColor: tokens.palette["gray-1000"] },
        }}
        tabBar={(props) => <TabBar {...props} />}
      >
        <Tabs.Screen name="dashboard" />
        {/* 최종 시안 탭바에는 앱 탭이 없다. 홈의 "전체보기"에서 들어간다 */}
        <Tabs.Screen name="apps" options={{ href: null }} />
        <Tabs.Screen name="missions" />
        <Tabs.Screen name="my" />
      </Tabs>
      {/* 실제 스크린타임이 있으면 시스템 알림이 대신한다 */}
      {screenTimeMode === "mock" ? <MissionNotification /> : null}
    </View>
  );
}
