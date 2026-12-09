import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Pedometer } from "expo-sensors";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { finishMission, MissionShell, useIsPreview } from "@/features/mission/MissionShell";
import { Ring } from "@/features/mission/Ring";

const GOAL = 10;

/** 3.3.5 일어나기: 걸음 수를 자동으로 세서 10걸음이면 끝 */
export default function StandUpScreen() {
  const preview = useIsPreview();
  const [steps, setSteps] = useState(0);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    let subscription: { remove: () => void } | null = null;
    (async () => {
      const ok = await Pedometer.isAvailableAsync();
      setAvailable(ok);
      if (!ok) return;
      await Pedometer.requestPermissionsAsync();
      subscription = Pedometer.watchStepCount((result) => setSteps(result.steps));
    })();
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    if (steps >= GOAL) finishMission("standup", preview);
  }, [steps, preview]);

  return (
    <MissionShell title="자리에서 일어나기">
      <View style={styles.heading}>
        <Text variant="title1_b_28">{"일어나서 10걸음\n걸어 보세요"}</Text>
      </View>
      {/* 시뮬레이터처럼 걸음 센서가 없는 기기에서는 원을 눌러 걸음을 대신 센다 */}
      <Pressable
        disabled={available}
        onPress={() => setSteps((s) => s + 1)}
        accessibilityLabel={available ? undefined : "한 걸음 세기"}
        style={styles.ring}
      >
        <Ring value={String(Math.min(steps, GOAL))} unit={`/ ${GOAL}걸음`} />
      </Pressable>
      {available ? null : (
        <Text variant="caption5_r_13" color="fg-neutral-tertiary" align="center">
          걸음 센서가 없어 원을 누르면 한 걸음씩 세요
        </Text>
      )}
    </MissionShell>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: tokens.spacing[24] },
  ring: { marginTop: tokens.spacing[56], marginBottom: tokens.spacing[16] },
});
