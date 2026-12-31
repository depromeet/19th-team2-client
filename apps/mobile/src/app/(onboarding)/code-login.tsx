import { tokens } from "@team2/shared";
import { fontFamilyByWeight, Text } from "@team2/ui";
import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, KeyboardAvoidingView, StyleSheet, TextInput, View } from "react-native";
import { ApiError } from "@/api/unwrap";
import { ActionButton } from "@/components/ActionButton";
import { DetailNav } from "@/components/DetailNav";
import { Screen } from "@/components/Screen";
import { Toast, useToast } from "@/components/Toast";
import { track } from "@/features/analytics/analytics";
import { signInWithCode } from "@/features/auth/session";
import { useSignInDestination } from "@/features/auth/useSignInDestination";

/** 스토어 심사용 코드 로그인. 시안에 없는 화면이라 닉네임 입력 화면(3.1.2)의 모양을 따른다 */
export default function CodeLoginScreen() {
  const toast = useToast();
  const destination = useSignInDestination();
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const [pending, setPending] = useState(false);
  const trimmed = code.trim();
  const canSubmit = trimmed !== "" && !pending;

  const submit = async () => {
    if (!canSubmit) return;
    Keyboard.dismiss();
    setPending(true);
    try {
      const next = await destination(await signInWithCode(trimmed));
      // 뒤로 가기로 로그인 화면에 돌아가지 않게 로그인 화면까지 함께 바꾼다
      router.dismissAll();
      router.replace(next);
    } catch (error) {
      if (error instanceof ApiError && error.code === "AUTH_INVALID_TEMP_CODE") {
        setWrong(true);
      } else {
        track("app_error", { error_type: "login_failed" });
        toast.show({ icon: "alert", text: "로그인 중 오류가 발생했어요" });
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior="padding">
      <Screen
        header={<DetailNav title="코드로 로그인" />}
        footer={<ActionButton label="로그인하기" disabled={!canSubmit} onPress={submit} />}
      >
        <View style={styles.field}>
          <TextInput
            value={code}
            onChangeText={(text) => {
              setCode(text);
              setWrong(false);
            }}
            placeholder="코드를 입력하세요."
            placeholderTextColor={tokens.palette["gray-500"]}
            style={[styles.input, wrong && styles.invalid]}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={submit}
            accessibilityLabel="로그인 코드"
          />
          {wrong && (
            <Text variant="caption2_r_12" color="red-500">
              코드가 맞지 않아요
            </Text>
          )}
        </View>
      </Screen>
      <Toast message={toast.message} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  field: { gap: tokens.spacing[8] },
  // TextInput은 Text variant를 못 받아 body1_m_16 값을 그대로 쓴다
  input: {
    height: 60,
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    borderWidth: tokens.stroke["1_5"],
    borderColor: tokens.palette["common-white"],
    backgroundColor: tokens.palette["common-white"],
    color: tokens.palette["gray-700"],
    fontFamily: fontFamilyByWeight[500],
    fontSize: tokens.typography.body1_m_16.fontSize,
  },
  invalid: { borderColor: tokens.palette["red-100"] },
});
