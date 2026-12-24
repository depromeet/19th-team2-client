import { tokens } from "@team2/shared";
import { fontFamilyByWeight, Icon, Text } from "@team2/ui";
import { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { DetailNav } from "@/components/DetailNav";
import { Toast, useToast } from "@/components/Toast";
import { ProfileAvatar } from "@/features/my/ProfileAvatar";
import { useSettings } from "@/features/settings/SettingsProvider";

const MAX_LENGTH = 12;
const ALLOWED = /^[가-힣a-zA-Z0-9]+$/;
// 한글을 조합하는 중(ㅎ, 홍기ㄹ)에는 낱자가 잠깐 들어오므로 오류로 보지 않는다
const TYPING = /^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9]*$/;

function nicknameError(nickname: string): string | null {
  if (!TYPING.test(nickname)) return "한글, 영문, 숫자만 입력할 수 있어요";
  if (nickname.length > MAX_LENGTH) return "12자까지 입력할 수 있어요.";
  return null;
}

/** 3.1.2 프로필 설정. 저장해도 화면에 머문다 (3.1.3) */
export default function NicknameScreen() {
  const { nickname, setNickname } = useSettings();
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState(nickname);
  const [focused, setFocused] = useState(false);
  const toast = useToast();
  const trimmed = input.trim();
  const error = nicknameError(trimmed);
  const canSave = error === null && ALLOWED.test(trimmed) && trimmed !== nickname;

  const save = () => {
    Keyboard.dismiss();
    setNickname(trimmed);
    setInput(trimmed);
    toast.show({ icon: "check-circle", text: "닉네임을 저장했어요" });
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav title="프로필 설정" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.profile}>
            <ProfileAvatar />
          </View>
          <View style={styles.field}>
            <View style={styles.label}>
              <Text variant="body1_m_16" color="gray-900">
                닉네임
              </Text>
            </View>
            <View
              style={[styles.inputBox, focused && styles.focused, error !== null && styles.invalid]}
            >
              <TextInput
                value={input}
                onChangeText={setInput}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="닉네임을 입력하세요."
                placeholderTextColor={tokens.palette["gray-500"]}
                style={styles.input}
                returnKeyType="done"
                onSubmitEditing={() => canSave && save()}
                accessibilityLabel="닉네임"
              />
              {input.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="닉네임 지우기"
                  hitSlop={8}
                  onPress={() => setInput("")}
                  style={styles.clear}
                >
                  <Icon name="x" size={16} color="gray-50" />
                </Pressable>
              ) : null}
            </View>
            {error ? (
              <View style={styles.label}>
                <Text variant="caption2_r_12" color="red-500">
                  {error}
                </Text>
              </View>
            ) : null}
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
      <Toast message={toast.message} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: tokens.palette["gray-50"] },
  scroll: { flexGrow: 1 },
  profile: {
    alignItems: "center",
    paddingTop: tokens.spacing[20],
    paddingHorizontal: tokens.spacing[20],
  },
  field: {
    gap: tokens.spacing[8],
    paddingVertical: tokens.spacing[24],
    paddingHorizontal: tokens.spacing[20],
  },
  label: { paddingHorizontal: tokens.spacing[4] },
  inputBox: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing[8],
    paddingVertical: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.radius[16],
    borderWidth: tokens.stroke["1_5"],
    borderColor: tokens.palette["common-white"],
    backgroundColor: tokens.palette["common-white"],
  },
  focused: { borderColor: tokens.palette["black-alpha-50"] },
  invalid: { borderColor: tokens.palette["red-100"] },
  // TextInput은 Text variant를 못 받아 body1_m_16 값을 그대로 쓴다
  input: {
    flex: 1,
    padding: 0,
    color: tokens.palette["gray-700"],
    fontFamily: fontFamilyByWeight[500],
    fontSize: tokens.typography.body1_m_16.fontSize,
  },
  clear: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["black-alpha-500"],
  },
  cta: { paddingTop: tokens.spacing[12], paddingHorizontal: tokens.spacing["side-margin"] },
});
