import { tokens } from "@team2/shared";
import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tokens.color["fg-neutral-primary"],
        tabBarInactiveTintColor: tokens.color["fg-neutral-tertiary"],
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: "대시보드" }} />
      <Tabs.Screen name="apps" options={{ title: "앱" }} />
      <Tabs.Screen name="missions" options={{ title: "미션" }} />
      <Tabs.Screen name="my" options={{ title: "마이" }} />
    </Tabs>
  );
}
