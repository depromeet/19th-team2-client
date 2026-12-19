import { Canvas, Picture } from "@shopify/react-native-skia";
import { tokens } from "@team2/shared";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MissionShell, useMissionStage } from "@/features/mission/MissionShell";
import { MissionDim, MissionGuide, MissionProgress } from "@/features/mission/missions/MissionHud";
import { useFrameLoop, vibrate } from "@/features/mission/missions/skia";
import { TREE_GOAL, TreeGame } from "@/features/mission/missions/treeGame";
import { useSounds } from "@/features/mission/missions/useSounds";

const SOUNDS = {
  bell1: require("../../../assets/missions/sounds/tree-bell-1.m4a"),
  bell2: require("../../../assets/missions/sounds/tree-bell-2.m4a"),
  bell3: require("../../../assets/missions/sounds/tree-bell-3.m4a"),
  bell4: require("../../../assets/missions/sounds/tree-bell-4.m4a"),
  bell5: require("../../../assets/missions/sounds/tree-bell-5.m4a"),
  finale: require("../../../assets/missions/sounds/tree-finale.m4a"),
  whoosh: require("../../../assets/missions/sounds/tree-whoosh.m4a"),
};
const BELLS = ["bell1", "bell2", "bell3", "bell4", "bell5"] as const;
/** 진행 막대 줄 높이 */
const PROGRESS_ROW = 20;
/** 완료 영역: 위 32 + 멘트 20 + 12 + 버튼 52 + 아래 max(32, 안전 영역) */
const COMPLETION_BODY = 32 + 20 + 12 + 52;

/** 트리 꾸미기 (핸드오프 tree.html): 오너먼트를 위로 튕겨 5개를 걸면 트리가 밝아지고 손글씨가 써진다 */
export default function TreeScreen() {
  return (
    <MissionShell>
      <Tree />
    </MissionShell>
  );
}

function Tree() {
  const { started, complete, navHeight } = useMissionStage();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const sounds = useSounds(SOUNDS);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [count, setCount] = useState(0);
  const [thrown, setThrown] = useState(false);
  const [finale, setFinale] = useState(false);
  // 생성 시점의 complete를 붙잡지 않도록 최신 값을 넣어 둔다
  const [completeRef] = useState({ complete: () => {} });
  useEffect(() => {
    completeRef.complete = complete;
  }, [complete, completeRef]);
  const [game] = useState(
    () =>
      new TreeGame(
        {
          onThrow: () => {
            setThrown(true);
            sounds.play("whoosh");
            vibrate(10);
          },
          onHang: (n) => {
            setCount(n);
            sounds.play(BELLS[n - 1] ?? "bell5");
          },
          onFinale: () => setFinale(true),
          onEnd: () => completeRef.complete(),
        },
        reduceMotion,
      ),
  );

  useEffect(() => {
    if (!size) return;
    const progressTop = navHeight + tokens.spacing[24];
    game.layout(
      size.width,
      size.height,
      progressTop,
      progressTop + PROGRESS_ROW,
      COMPLETION_BODY + Math.max(tokens.spacing[32], insets.bottom),
    );
  }, [size, navHeight, insets.bottom, game]);

  // 다 걸면 0.5초 뒤 진행 막대를 숨기고, 0.45초 뒤 높은 화음이 울린다
  const [progressHidden, setProgressHidden] = useState(false);
  useEffect(() => {
    if (!finale) return;
    const hide = setTimeout(() => setProgressHidden(true), 500);
    const chord = setTimeout(() => sounds.play("finale"), 450);
    return () => {
      clearTimeout(hide);
      clearTimeout(chord);
    };
  }, [finale, sounds]);

  const { picture } = useFrameLoop(size ? (canvas, now, dt) => game.frame(canvas, now, dt) : null);

  return (
    <View
      style={styles.root}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize({ width, height });
      }}
      onStartShouldSetResponder={() => started}
      onMoveShouldSetResponder={() => started}
      onResponderGrant={(e) => game.down(e.nativeEvent.pageX, e.nativeEvent.pageY)}
      onResponderMove={(e) => game.moveTo(e.nativeEvent.pageX, e.nativeEvent.pageY)}
      onResponderRelease={(e) => game.up(e.nativeEvent.pageX, e.nativeEvent.pageY)}
      onResponderTerminate={() => game.cancel()}
    >
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Picture picture={picture} />
      </Canvas>
      <MissionProgress count={count} total={TREE_GOAL} tone="white" visible={!progressHidden} />
      <MissionGuide
        text="오너먼트를 위로 튕겨서 트리에 걸어 주세요"
        visible={!thrown}
        shade={false}
      />
      <MissionDim tone="bottom" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["common-black"] },
});
