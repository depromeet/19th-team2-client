import { formatNumber, MINIMUM_WAGE, tokens } from "@team2/shared";
import { fontFamilyByWeight, Text } from "@team2/ui";
import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { SmallButton } from "@/components/ActionButton";
import { track } from "@/features/analytics/analytics";
import { wageError } from "@/features/settings/wage";

const MAX_DIGITS = 6;

type WageFieldProps = {
  /** 쉼표 없는 숫자. 비어 있을 수 있다 */
  value: string;
  onChange: (value: string) => void;
};

/** 시급 입력칸 + 오류 문구 + 최저시급 적용 (0.4, 3.2). 온보딩과 마이페이지가 함께 쓴다 */
export function WageField({ value, onChange }: WageFieldProps) {
  const [focused, setFocused] = useState(false);
  const error = wageError(value);

  return (
    <View style={styles.wrap}>
      <View style={[styles.field, focused && styles.focused, error !== null && styles.invalid]}>
        <TextInput
          value={value === "" ? "" : formatNumber(Number(value))}
          onChangeText={(text) => {
            const digits = text.replace(/\D/g, "").slice(0, MAX_DIGITS);
            onChange(digits === "" ? "" : String(Number(digits)));
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          keyboardType="number-pad"
          selectionColor={tokens.palette["primary-400"]}
          style={styles.input}
          accessibilityLabel="시급"
        />
        <Text variant="sub3_m_18" color="gray-600">
          원
        </Text>
      </View>
      <View style={styles.below}>
        <View style={styles.error} accessibilityLiveRegion="polite">
          {error ? (
            <Text variant="caption2_r_12" color="red-500">
              {error}
            </Text>
          ) : null}
        </View>
        <SmallButton
          label="최저시급 적용"
          onPress={() => {
            track("button_click", { button_name: "minimum_wage" });
            onChange(String(MINIMUM_WAGE));
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: tokens.spacing[10] },
  field: {
    height: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[4],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    borderWidth: tokens.stroke["1_5"],
    borderColor: tokens.palette["common-white"],
    backgroundColor: tokens.palette["common-white"],
  },
  focused: { borderColor: tokens.palette["black-alpha-50"] },
  invalid: { borderColor: tokens.palette["red-100"] },
  // TextInput은 Text variant를 못 받아 sub1_m_24 값을 그대로 쓴다
  input: {
    flex: 1,
    padding: 0,
    color: tokens.palette["gray-600"],
    fontFamily: fontFamilyByWeight[500],
    fontSize: tokens.typography.sub1_m_24.fontSize,
  },
  below: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: tokens.spacing[4],
  },
  error: { flex: 1 },
});
