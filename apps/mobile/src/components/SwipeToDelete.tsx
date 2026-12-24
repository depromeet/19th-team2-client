import { tokens } from "@team2/shared";
import { Icon } from "@team2/ui";
import { type ReactNode, useRef } from "react";
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";

type SwipeToDeleteProps = {
  children: ReactNode;
  onDelete: () => void;
  /** 삭제할 대상 이름 (스크린리더용) */
  name: string;
  /** 행과 삭제 버튼 사이 간격 */
  gap: number;
  /** 삭제 버튼 크기·모서리 */
  buttonStyle: StyleProp<ViewStyle>;
};

/** 왼쪽으로 밀면 오른쪽에 빨간 삭제 버튼이 나온다 (온보딩 앱 선택, 앱 관리) */
export function SwipeToDelete({ children, onDelete, name, gap, buttonStyle }: SwipeToDeleteProps) {
  const swipeable = useRef<SwipeableMethods>(null);
  const remove = () => {
    swipeable.current?.close();
    onDelete();
  };
  return (
    // 스크린리더는 밀기 제스처를 쓸 수 없어 동작 목록으로도 지울 수 있게 한다
    <View
      accessibilityActions={[{ name: "delete", label: `${name} 삭제` }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === "delete") remove();
      }}
    >
      <ReanimatedSwipeable
        ref={swipeable}
        friction={1.5}
        rightThreshold={32}
        overshootRight={false}
        renderRightActions={(progress) => (
          <DeleteAction
            progress={progress}
            name={name}
            gap={gap}
            buttonStyle={buttonStyle}
            onPress={remove}
          />
        )}
      >
        {children}
      </ReanimatedSwipeable>
    </View>
  );
}

type DeleteActionProps = Pick<SwipeToDeleteProps, "name" | "gap" | "buttonStyle"> & {
  progress: SharedValue<number>;
  onPress: () => void;
};

function DeleteAction({ progress, name, gap, buttonStyle, onPress }: DeleteActionProps) {
  // 닫혀 있을 때 행의 둥근 모서리 뒤로 빨간색이 비치지 않게 감춘다
  const style = useAnimatedStyle(() => ({ opacity: progress.value > 0 ? 1 : 0 }));
  return (
    <Animated.View style={[styles.action, { paddingLeft: gap }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name} 삭제`}
        onPress={onPress}
        style={[styles.button, buttonStyle]}
      >
        <Icon name="trash" size={28} color="gray-50" />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  action: { justifyContent: "center" },
  button: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["red-500"],
  },
});
