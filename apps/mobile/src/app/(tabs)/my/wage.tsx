import { formatNumber, MINIMUM_WAGE, tokens } from "@team2/shared";
import { fontFamilyByWeight, Text } from "@team2/ui";
import { router } from "expo-router";
import { type ComponentRef, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { DetailNav } from "@/components/DetailNav";
import { useSettings } from "@/features/settings/SettingsProvider";
import { wageError } from "@/features/settings/wage";

type Mode = "custom" | "minimum";

/** 03~05 내 1시간의 가치: 직접 입력하기 / 최저시급으로 하기 중 하나를 고른다 */
export default function MyWageScreen() {
  const { hourlyWage, setHourlyWage } = useSettings();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [mode, setMode] = useState<Mode>(hourlyWage === MINIMUM_WAGE ? "minimum" : "custom");
  const [input, setInput] = useState(hourlyWage === MINIMUM_WAGE ? "" : String(hourlyWage));
  const [editing, setEditing] = useState(false);
  const custom = Number(input.replace(/\D/g, ""));
  const next = mode === "minimum" ? MINIMUM_WAGE : custom;
  const error = mode === "custom" ? wageError(input) : null;
  const canSave = next > 0 && error === null && next !== hourlyWage;

  const startEditing = () => {
    setMode("custom");
    setEditing(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };
  const save = () => {
    setHourlyWage(next);
    router.back();
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav title="내 1시간의 가치" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.heading}>
            <Text variant="title2_b_24" color="common-white">
              {"내 시간을\n금액으로 보여드려요"}
            </Text>
          </View>

          <View style={styles.options}>
            {/* 내 시급 입력하기 */}
            <Animated.View layout={LinearTransition.duration(200)}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: mode === "custom" }}
                onPress={mode === "custom" ? undefined : startEditing}
                style={[styles.option, mode === "custom" && styles.optionOn]}
              >
                <OptionTitle
                  title="내 시급 입력하기"
                  description="알바나 월급 기준으로 직접 넣어요"
                  selected={mode === "custom"}
                />
                {mode === "custom" ? (
                  <View style={styles.box}>
                    {editing || custom === 0 ? (
                      <>
                        <TextInput
                          ref={inputRef}
                          // 입력 중에 쉼표를 넣으면 글자 수가 바뀌어 커서가 끝으로 튄다. 쉼표는 입력을 마친 뒤에만 붙인다
                          value={editing ? input : custom > 0 ? formatNumber(custom) : ""}
                          onChangeText={(text) => setInput(text.replace(/\D/g, ""))}
                          onFocus={() => setEditing(true)}
                          onBlur={() => setEditing(false)}
                          keyboardType="number-pad"
                          style={styles.input}
                          accessibilityLabel="시급"
                        />
                        <Text variant="body2_r_16" color="gray-200">
                          원 / 1시간
                        </Text>
                      </>
                    ) : (
                      <>
                        <View style={styles.flex}>
                          <Text variant="title2_b_24" color="gray-50">
                            {formatNumber(custom)}
                            <Text variant="body2_r_16" color="gray-200">
                              {" 원 / 1시간"}
                            </Text>
                          </Text>
                        </View>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="시급 바꾸기"
                          onPress={startEditing}
                          style={styles.change}
                        >
                          <Text variant="body2_r_16" color="gray-50">
                            바꾸기
                          </Text>
                        </Pressable>
                      </>
                    )}
                  </View>
                ) : null}
                {error ? (
                  <Text variant="caption2_r_12" color="red-500">
                    {error}
                  </Text>
                ) : null}
              </Pressable>
            </Animated.View>

            {/* 최저시급으로 하기 */}
            <Animated.View layout={LinearTransition.duration(200)} style={styles.minimum}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: mode === "minimum" }}
                onPress={() => {
                  inputRef.current?.blur();
                  setMode("minimum");
                }}
                style={[styles.option, mode === "minimum" && styles.optionOn]}
              >
                <OptionTitle
                  title="최저시급으로 하기"
                  description={
                    mode === "minimum"
                      ? `2026년 최저시급 ${formatNumber(MINIMUM_WAGE)}원`
                      : "2026년 최저시급 기준으로 계산해요"
                  }
                  selected={mode === "minimum"}
                />
                {mode === "minimum" ? null : (
                  <View style={styles.box}>
                    <Text variant="title2_b_24" color="gray-50">
                      {formatNumber(MINIMUM_WAGE)}
                      <Text variant="body2_r_16" color="gray-200">
                        {" 원 / 1시간"}
                      </Text>
                    </Text>
                  </View>
                )}
              </Pressable>
              <Text variant="caption2_r_12" color="gray-400">
                {"  바꾼 금액은 오늘부터 적용돼요. 지난 기록은 그대로 남아요."}
              </Text>
            </Animated.View>
          </View>
        </ScrollView>
        <View
          style={[
            styles.cta,
            { paddingBottom: Math.max(tokens.spacing[32], insets.bottom + tokens.spacing[8]) },
          ]}
        >
          <ActionButton label="저장하기" disabled={!canSave} onPress={save} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function OptionTitle({
  title,
  description,
  selected,
}: {
  title: string;
  description: string;
  selected: boolean;
}) {
  return (
    <View style={styles.optionTitle}>
      <Text variant="title5_b_16" color="gray-50">
        {title}
      </Text>
      <Text variant="body2_r_16" color={selected ? "gray-200" : "gray-300"}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  scroll: { flexGrow: 1 },
  heading: { padding: tokens.spacing[20] },
  options: {
    gap: tokens.spacing[16],
    paddingVertical: tokens.spacing[24],
    paddingHorizontal: tokens.spacing["side-margin"],
  },
  minimum: { gap: tokens.spacing[12] },
  option: {
    gap: tokens.spacing[12],
    paddingVertical: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[20],
    borderRadius: tokens.radius[20],
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: tokens.palette["gray-700"],
  },
  // Figma: gray/800 → primary/500 그라데이션이 카드 위쪽 절반에서 끝난다. 끝 색은 그 지점의 섞인 색이다
  optionOn: {
    backgroundColor: tokens.palette["gray-800"],
    experimental_backgroundImage: `linear-gradient(190deg, ${tokens.palette["gray-800"]} 0%, #412771 100%)`,
    borderColor: `${tokens.palette["primary-500"]}B3`,
  },
  optionTitle: { gap: tokens.spacing[2] },
  box: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[2],
    paddingVertical: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[12],
    backgroundColor: tokens.palette["black-alpha-500"],
  },
  // TextInput은 Text variant를 못 받아 title2_b_24 값을 그대로 쓴다
  input: {
    flex: 1,
    padding: 0,
    color: tokens.palette["gray-50"],
    fontFamily: fontFamilyByWeight[700],
    fontSize: tokens.typography.title2_b_24.fontSize,
  },
  change: {
    paddingVertical: tokens.spacing[8],
    paddingHorizontal: 14,
    borderRadius: 40,
    backgroundColor: tokens.palette["primary-700"],
  },
  cta: { paddingTop: tokens.spacing[12], paddingHorizontal: tokens.spacing["side-margin"] },
});
