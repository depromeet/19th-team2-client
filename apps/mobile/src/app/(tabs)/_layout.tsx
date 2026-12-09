import { Tabs } from "expo-router";
import { View } from "react-native";
import { MissionNotification } from "@/components/MissionNotification";
import { TabBar } from "@/components/TabBar";

export default function TabsLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{ headerShown: false, animation: "shift" }}
        tabBar={(props) => <TabBar {...props} />}
      >
        <Tabs.Screen name="dashboard" />
        <Tabs.Screen name="apps" />
        <Tabs.Screen name="missions" />
        <Tabs.Screen name="my" />
      </Tabs>
      <MissionNotification />
    </View>
  );
}
