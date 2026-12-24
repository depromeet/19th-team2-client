import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { useRef, useState } from "react";
import { type NativeScrollEvent, type NativeSyntheticEvent, StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { SheetToast, useToast } from "@/components/Toast";

const HEIGHT = 216;
/** 한 칸을 넘기는 거리 (행 32 + 간격 12) */
const PITCH = 44;
// 상세 명세 Case 03: 가운데에서 0~4칸 떨어진 항목의 위치(px)·크기·X축 회전(도)·불투명도
const STEPS = [0, 1, 2, 3, 4];
const OFFSET = [0, 34, 66, 94, 116];
const SCALE = [1, 0.945, 0.838, 0.691, 0.592];
const ROTATE = [0, 27.3, 43.8, 59.7, 71.2];
const OPACITY = [1, 0.38, 0.26, 0.16, 0];

type IntervalPickerSheetProps = {
  visible: boolean;
  minutes: number;
  onClose: () => void;
  onConfirm: (minutes: number) => void;
};

/** 3.3.3.5 알림 주기 고르기 (시·분 휠). 0시간 0분에서 확인을 누르면 시트 위 토스트로 알려 준다 */
export function IntervalPickerSheet({
  visible,
  minutes,
  onClose,
  onConfirm,
}: IntervalPickerSheetProps) {
  // 열 때마다 지금 주기에서 시작하도록 새로 만든다
  return visible ? <PickerSheet minutes={minutes} onClose={onClose} onConfirm={onConfirm} /> : null;
}

function PickerSheet({ minutes, onClose, onConfirm }: Omit<IntervalPickerSheetProps, "visible">) {
  const [hours, setHours] = useState(Math.floor(minutes / 60));
  const [mins, setMins] = useState(minutes % 60);
  const toast = useToast();
  const confirm = () => {
    const total = hours * 60 + mins;
    if (total > 0) onConfirm(total);
    else toast.show({ icon: "alert", text: "가능한 알림 주기가 아니에요" });
  };

  return (
    <BottomSheet
      visible
      onClose={onClose}
      title="알림 주기 설정"
      titleColor="gray-600"
      above={<SheetToast message={toast.message} />}
      actions={
        <>
          <ActionButton label="닫기" type="alpha" flex onPress={onClose} />
          <ActionButton label="확인" flex onPress={confirm} />
        </>
      }
    >
      <View style={styles.wheels}>
        <View pointerEvents="none" style={styles.highlight} />
        <Wheel count={24} initial={hours} onChange={setHours} unit="시간" />
        <Wheel count={60} initial={mins} onChange={setMins} unit="분" />
      </View>
    </BottomSheet>
  );
}

function Wheel({
  count,
  initial,
  onChange,
  unit,
}: {
  count: number;
  /** 처음 위치. 이후에는 사용자가 굴린 위치가 값이다 */
  initial: number;
  onChange: (value: number) => void;
  unit: string;
}) {
  const ref = useRef<Animated.ScrollView>(null);
  const [value, setValue] = useState(initial);
  const offset = useSharedValue(initial * PITCH);
  const onScroll = useAnimatedScrollHandler((e) => {
    offset.value = e.contentOffset.y;
  });
  const select = (next: number) => {
    setValue(next);
    onChange(next);
  };
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.max(
      0,
      Math.min(count - 1, Math.round(e.nativeEvent.contentOffset.y / PITCH)),
    );
    if (index !== value) select(index);
  };

  return (
    <View style={styles.wheelRow}>
      <Animated.ScrollView
        ref={ref}
        style={styles.wheel}
        contentOffset={{ x: 0, y: initial * PITCH }}
        contentContainerStyle={styles.wheelContent}
        showsVerticalScrollIndicator={false}
        snapToInterval={PITCH}
        decelerationRate="fast"
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={settle}
        onScrollEndDrag={(e) => {
          // 손을 떼자마자 멈춘 경우에는 관성 스크롤 끝 이벤트가 오지 않는다
          if (Math.abs(e.nativeEvent.velocity?.y ?? 0) < 0.05) settle(e);
        }}
        accessibilityRole="adjustable"
        accessibilityLabel={`${value}${unit}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => {
          const next = e.nativeEvent.actionName === "increment" ? value + 1 : value - 1;
          if (next < 0 || next >= count) return;
          select(next);
          ref.current?.scrollTo({ y: next * PITCH, animated: true });
        }}
      >
        {Array.from({ length: count }, (_, n) => n).map((n) => (
          <WheelItem key={n} index={n} offset={offset} />
        ))}
      </Animated.ScrollView>
      <Text variant="sub3_m_18" color="gray-700">
        {unit}
      </Text>
    </View>
  );
}

function WheelItem({ index, offset }: { index: number; offset: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const steps = index - offset.value / PITCH;
    const distance = Math.min(4, Math.abs(steps));
    const side = steps < 0 ? -1 : 1;
    // 스크롤은 칸마다 PITCH만큼 움직이므로, 명세 위치와의 차이만큼만 옮긴다
    const shift = side * (interpolate(distance, STEPS, OFFSET) - Math.abs(steps) * PITCH);
    return {
      opacity: interpolate(distance, STEPS, OPACITY),
      transform: [
        { translateY: shift },
        { perspective: 600 },
        { rotateX: `${-side * interpolate(distance, STEPS, ROTATE)}deg` },
        { scale: interpolate(distance, STEPS, SCALE) },
      ],
    };
  });
  return (
    <Animated.View style={[styles.item, style]}>
      <Text variant="sub2_m_20" color="gray-700">
        {String(index).padStart(2, "0")}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wheels: {
    height: HEIGHT,
    flexDirection: "row",
    justifyContent: "center",
    gap: tokens.spacing[32],
    overflow: "hidden",
  },
  highlight: {
    position: "absolute",
    left: tokens.spacing[20],
    right: tokens.spacing[20],
    top: (HEIGHT - PITCH) / 2,
    height: PITCH,
    borderRadius: tokens.radius[32],
    backgroundColor: tokens.palette["primary-alpha-200"],
  },
  wheelRow: { height: HEIGHT, flexDirection: "row", alignItems: "center" },
  wheel: { width: 48, height: HEIGHT, flexGrow: 0 },
  wheelContent: { paddingVertical: (HEIGHT - PITCH) / 2 },
  item: { height: PITCH, alignItems: "center", justifyContent: "center" },
});
