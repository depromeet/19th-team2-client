import { tokens } from "@team2/shared";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { MissionNotification } from "@/components/MissionNotification";
import { TabBar } from "@/components/TabBar";

export default function TabsLayout() {
  return (
    <View style={{ flex: 1 }}>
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
      <MissionNotification />
    </View>
  );
}
