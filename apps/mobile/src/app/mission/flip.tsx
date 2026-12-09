import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { Accelerometer } from "expo-sensors";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { finishMission, MissionShell, useIsPreview } from "@/features/mission/MissionShell";
import { Ring } from "@/features/mission/Ring";

const SECONDS = 30;
// 화면이 바닥을 향하면 중력이 z축 음수 방향으로 잡힌다.
const FACE_DOWN_Z = -0.8;

/** 3.3.6 휴대폰 뒤집기: 뒤집어 둔 동안만 30초를 센다 */
export default function FlipScreen() {
  const preview = useIsPreview();
  const [faceDown, setFaceDown] = useState(false);
  const [left, setLeft] = useState(SECONDS);

  useEffect(() => {
    Accelerometer.setUpdateInterval(300);
    const subscription = Accelerometer.addListener(({ z }) => setFaceDown(z < FACE_DOWN_Z));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (left <= 0) {
      finishMission("flip", preview);
      return;
    }
    if (!faceDown) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [faceDown, left, preview]);

  return (
    <MissionShell title="휴대폰 뒤집기">
      <View style={styles.heading}>
        <Text variant="title1_b_28">{"휴대폰을 뒤집고\n30초만 쉬어 보세요"}</Text>
      </View>
      <View style={styles.ring}>
        <Ring value={String(left)} unit="초" />
      </View>
      <Text variant="caption2_r_12" color="fg-neutral-tertiary" align="center">
        {faceDown ? "좋아요, 그대로 두세요" : "화면이 바닥을 향하도록 뒤집어 주세요"}
      </Text>
    </MissionShell>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: tokens.spacing[24] },
  ring: { marginTop: tokens.spacing[56], marginBottom: tokens.spacing[16] },
});
