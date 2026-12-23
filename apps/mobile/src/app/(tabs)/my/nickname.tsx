import { tokens } from "@team2/shared";
import { fontFamilyByWeight, Icon, Text } from "@team2/ui";
import { router } from "expo-router";
import { useEffect, useState } from "react";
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
import { profile } from "@/features/mock/data";
import { ProfileAvatar } from "@/features/my/ProfileAvatar";
import { useSettings } from "@/features/settings/SettingsProvider";

const MAX_LENGTH = 10;
// 시안 안내 문구 "한글과 숫자만 가능해요"를 따른다. 최대 길이는 정해지지 않아 10자로 둔다.
const ALLOWED = /^[가-힣0-9]+$/;
// 한글을 조합하는 중(ㅎ, 홍기ㄹ)에는 낱자가 잠깐 들어오므로 오류로 보지 않는다
const TYPING = /^[가-힣ㄱ-ㅎㅏ-ㅣ0-9]+$/;

/** 05 닉네임 수정: 기본 → 입력 중 → (오류) → 저장 후 토스트 */
export default function NicknameScreen() {
  const { nickname, setNickname } = useSettings();
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState(nickname);
  const [saved, setSaved] = useState(false);
  const toast = useToast(1500);
  const trimmed = input.trim();
  const invalid = trimmed.length > 0 && !TYPING.test(trimmed);
  const canSave = ALLOWED.test(trimmed) && trimmed !== nickname && !saved;

  const save = () => {
    Keyboard.dismiss();
    setNickname(trimmed);
    setSaved(true);
    toast.show({ icon: "check-circle", text: "닉네임을 저장했어요" });
  };

  // 저장 토스트를 보여 준 뒤 계정 관리로 돌아간다
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => router.back(), 1500);
    return () => clearTimeout(timer);
  }, [saved]);

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav title="닉네임 수정" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.profile}>
            <ProfileAvatar />
            <View style={styles.profileText}>
              <Text variant="title3_b_20" color="common-white" align="center">
                {nickname}
              </Text>
              <Text variant="caption2_r_12" color="gray-300" align="center">
                {`함께한 지 ${profile.daysTogether}일째`}
              </Text>
            </View>
          </View>
          <View style={styles.field}>
            <View style={styles.label}>
              <Text variant="title5_b_16" color="gray-200">
                닉네임
              </Text>
            </View>
            <View style={styles.inputBox}>
              <TextInput
                value={input}
                onChangeText={setInput}
                maxLength={MAX_LENGTH}
                placeholder="닉네임을 입력하세요."
                placeholderTextColor={tokens.palette["gray-500"]}
                style={styles.input}
                returnKeyType="done"
                onSubmitEditing={() => canSave && save()}
                accessibilityLabel="닉네임"
                editable={!saved}
              />
              {input.length > 0 && !saved ? (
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
            {invalid ? (
              <View style={styles.label}>
                <Text variant="caption2_r_12" color="gray-400">
                  한글과 숫자만 가능해요
                </Text>
              </View>
            ) : null}
          </View>
        </ScrollView>
        <View
          style={[
            styles.cta,
            { paddingBottom: Math.max(tokens.spacing[20], insets.bottom + tokens.spacing[8]) },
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
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  scroll: { flexGrow: 1 },
  profile: {
    alignItems: "center",
    gap: tokens.spacing[16],
    paddingTop: tokens.spacing[20],
    paddingHorizontal: tokens.spacing[20],
  },
  profileText: { alignSelf: "stretch", gap: tokens.spacing[4] },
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
    borderRadius: tokens.radius[12],
    backgroundColor: tokens.palette["gray-800"],
  },
  // TextInput은 Text variant를 못 받아 body1_m_16 값을 그대로 쓴다
  input: {
    flex: 1,
    padding: 0,
    color: tokens.palette["gray-50"],
    fontFamily: fontFamilyByWeight[500],
    fontSize: tokens.typography.body1_m_16.fontSize,
  },
  clear: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.palette["white-alpha-100"],
  },
  cta: { paddingTop: tokens.spacing[12], paddingHorizontal: tokens.spacing["side-margin"] },
});
