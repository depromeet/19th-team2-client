import { tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import { useRef, useState } from "react";
import { type NativeScrollEvent, type NativeSyntheticEvent, StyleSheet, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";

const ROW = 32;
// Figma Day/Minute Wheel: 가운데에서 멀어질수록 1 → 0.38 → 0.26 → 0.16 → 0
const FADE = [1, 0.38, 0.26, 0.16, 0];

type IntervalPickerSheetProps = {
  visible: boolean;
  minutes: number;
  onClose: () => void;
  onConfirm: (minutes: number) => void;
};

/** 앱 상세 설정 > 알림 주기 직접 고르기 (시·분 휠). 0시간 0분은 고를 수 없다 */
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
  const valid = hours * 60 + mins > 0;

  return (
    <BottomSheet
      visible
      onClose={onClose}
      title={valid ? "알림 주기를 선택해주세요" : "가능한 알림 주기가 아니에요"}
      actions={
        <>
          <ActionButton label="취소" type="alpha" flex onPress={onClose} />
          <ActionButton
            label="확인"
            flex
            disabled={!valid}
            onPress={() => onConfirm(hours * 60 + mins)}
          />
        </>
      }
    >
      <View style={styles.wheels}>
        <View pointerEvents="none" style={styles.highlight} />
        <View style={styles.column}>
          <Wheel count={24} initial={hours} onChange={setHours} unit="시간" />
        </View>
        <View style={styles.column}>
          <Wheel count={60} initial={mins} onChange={setMins} unit="분" />
        </View>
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
  const offset = useSharedValue(initial * ROW);
  const onScroll = useAnimatedScrollHandler((e) => {
    offset.value = e.contentOffset.y;
  });
  const select = (next: number) => {
    setValue(next);
    onChange(next);
  };
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.max(0, Math.min(count - 1, Math.round(e.nativeEvent.contentOffset.y / ROW)));
    if (index !== value) select(index);
  };

  return (
    <Animated.ScrollView
      ref={ref}
      style={styles.wheel}
      contentOffset={{ x: 0, y: initial * ROW }}
      contentContainerStyle={styles.wheelContent}
      showsVerticalScrollIndicator={false}
      snapToInterval={ROW}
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
        ref.current?.scrollTo({ y: next * ROW, animated: true });
      }}
    >
      {Array.from({ length: count }, (_, n) => n).map((n) => (
        <WheelItem key={n} index={n} offset={offset} />
      ))}
    </Animated.ScrollView>
  );
}

function WheelItem({ index, offset }: { index: number; offset: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const distance = Math.abs(index - offset.value / ROW);
    const step = Math.min(FADE.length - 1, Math.floor(distance));
    const from = FADE[step] ?? 0;
    const to = FADE[Math.min(FADE.length - 1, step + 1)] ?? 0;
    return { opacity: from + (to - from) * (distance - step) };
  });
  return (
    <Animated.View style={[styles.item, style]}>
      <Text variant="sub2_m_20" color="gray-50">
        {String(index).padStart(2, "0")}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wheels: {
    height: 216,
    flexDirection: "row",
    justifyContent: "center",
    gap: tokens.spacing[24],
  },
  highlight: {
    position: "absolute",
    left: 18,
    right: 18,
    top: (216 - ROW) / 2,
    height: ROW,
    borderRadius: ROW,
    backgroundColor: tokens.palette["primary-alpha-200"],
  },
  column: { width: 70, height: 216 },
  wheel: { height: 216 },
  wheelContent: { paddingVertical: (216 - ROW) / 2 },
  item: { height: ROW, alignItems: "center", justifyContent: "center" },
});
