import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { DetailNav, NavIconButton } from "@/components/DetailNav";
import { enterStagger } from "@/components/motion";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { Toast, useToast } from "@/components/Toast";
import { AppCard } from "@/features/app-limit/AppCard";
import { sortApps } from "@/features/app-limit/sortApps";
import { useTodayUsage } from "@/features/screen-time/useTodayUsage";
import { useSettings } from "@/features/settings/SettingsProvider";

/** 08 앱 관리 (홈 "전체보기", 마이 > 앱 관리에서 들어온다) */
export default function AppsScreen() {
  const { registeredApps: registered, limits, setLimit, hourlyWage } = useSettings();
  const usage = useTodayUsage();
  const { deleted } = useLocalSearchParams<{ deleted?: string }>();
  const toast = useToast();
  // 벨을 누른 카드가 손가락 아래에서 자리를 옮기지 않도록, 순서는 화면에 들어올 때만 다시 맞춘다
  const latest = useRef({ registered, limits, minutes: usage.byApp });
  latest.current = { registered, limits, minutes: usage.byApp };
  const [order, setOrder] = useState(() =>
    sortApps(registered, limits, usage.byApp).map((app) => app.id),
  );
  useFocusEffect(
    useCallback(() => {
      const { registered, limits, minutes } = latest.current;
      setOrder(sortApps(registered, limits, minutes).map((app) => app.id));
    }, []),
  );
  const rank = (id: string) => {
    const index = order.indexOf(id);
    return index === -1 ? order.length : index;
  };
  const apps = [...registered].sort((a, b) => rank(a.id) - rank(b.id));

  // 편집 화면에서 지우고 돌아오면 토스트를 띄운다
  useEffect(() => {
    if (!deleted) return;
    toast.show({ icon: "delete", text: `앱 ${deleted}개를 삭제했어요` });
    router.setParams({ deleted: undefined });
  }, [deleted, toast.show]);

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav
        title="앱 관리"
        onBack={() => (router.canGoBack() ? router.back() : router.navigate("/dashboard"))}
        right={
          <NavIconButton accessibilityLabel="앱 추가" onPress={() => router.push("/app-limit/new")}>
            <Icon name="plus" color="gray-50" />
          </NavIconButton>
        }
      />
      <ScrollView contentContainerStyle={styles.container}>
        <Text variant="title2_b_24" color="gray-50">
          {"등록된 앱을\n관리해보세요"}
        </Text>
        <View style={styles.list}>
          <View style={styles.listHeader}>
            <Text variant="body1_m_16" color="gray-50">
              {`등록된 앱 ${apps.length}`}
            </Text>
            {apps.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => router.push("/app-limit/edit")}
              >
                <Text variant="body2_r_16" color="gray-300">
                  편집
                </Text>
              </Pressable>
            ) : null}
          </View>
          <Animated.View layout={LinearTransition.duration(220)} style={styles.cards}>
            {apps.map((app, i) => {
              const limit = limits[app.id];
              if (!limit) return null;
              return (
                <Animated.View
                  key={app.id}
                  entering={enterStagger(i)}
                  layout={LinearTransition.duration(220)}
                >
                  <AppCard
                    app={app}
                    minutes={usage.byApp[app.id] ?? 0}
                    hourlyWage={hourlyWage}
                    onPress={() =>
                      router.push({ pathname: "/app-limit/[id]", params: { id: app.id } })
                    }
                    trailing={
                      <Pressable
                        accessibilityRole="switch"
                        accessibilityState={{ checked: limit.enabled }}
                        accessibilityLabel={`${app.name || "앱"} 미션 알림`}
                        hitSlop={10}
                        onPress={() => {
                          const enabled = !limit.enabled;
                          setLimit(app.id, { ...limit, enabled });
                          toast.show({
                            // iOS는 앱 이름을 읽을 수 없다
                            icon: "check-circle",
                            text: `${app.name || "앱"} 알림을 ${enabled ? "켰어요" : "껐어요"}`,
                          });
                        }}
                      >
                        <Icon
                          name="bell-solid"
                          color={limit.enabled ? "primary-200" : "gray-600"}
                        />
                      </Pressable>
                    }
                  />
                </Animated.View>
              );
            })}
          </Animated.View>
        </View>
      </ScrollView>
      <Toast message={toast.message} />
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
  list: { gap: tokens.spacing[12] },
  listHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cards: { gap: tokens.spacing[12] },
});
