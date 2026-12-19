import { tokens } from "@team2/shared";
import { Icon, Text } from "@team2/ui";
import Constants from "expo-constants";
import * as Device from "expo-device";
import { useState } from "react";
import { Linking, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DetailNav } from "@/components/DetailNav";
import { MenuCard, MenuRow } from "@/components/MenuCard";
import { type NoticeMessage, NoticeToast } from "@/components/NoticeToast";
import { TAB_BAR_HEIGHT } from "@/components/TabBar";
import { useToast } from "@/components/Toast";
import { Dropdown, DropdownItem } from "@/features/my/Dropdown";

// 문의 메일 주소가 아직 정해지지 않아 받는 사람 없이 메일 앱을 연다. 정해지면 여기에 넣는다.
const SUPPORT_EMAIL = "";

function openMail(onFail: () => void) {
  const body = [
    "",
    "",
    "---",
    `앱 버전: ${Constants.expoConfig?.version ?? "-"}`,
    `기기: ${Device.modelName ?? "-"} (${Platform.OS} ${Platform.Version})`,
  ].join("\n");
  const query = `subject=${encodeURIComponent("[Pauz 문의]")}&body=${encodeURIComponent(body)}`;
  Linking.openURL(`mailto:${SUPPORT_EMAIL}?${query}`).catch(onFail);
}

/** 09 문의하기 */
export default function InquiryScreen() {
  const [open, setOpen] = useState(false);
  const toast = useToast<NoticeMessage>();
  const mailFailed = () =>
    toast.show({
      title: "메일 앱을 열 수 없어요",
      description: "기기에 메일 앱이 있는지 확인해 주세요",
    });
  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <DetailNav title="문의하기" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.heading}>
          <Text variant="title2_b_24" color="common-white">
            무엇을 도와드릴까요?
          </Text>
        </View>
        <View style={styles.content}>
          <Dropdown
            title="문의하기"
            caption="불편한 점이 있다면 보내주세요"
            open={open}
            onToggle={() => setOpen(!open)}
          >
            <DropdownItem onPress={() => openMail(mailFailed)} accessibilityLabel="메일로 문의하기">
              <Text variant="body1_m_16" color="common-white">
                메일로 문의하기
              </Text>
              <Icon name="chevron-right" color="gray-500" />
            </DropdownItem>
            <DropdownItem>
              <Text variant="caption2_r_12" color="gray-400">
                답변은 보내주신 메일로 [영업일 1–2일] 안에 드려요. 메일 앱을 열면 앱 버전과 기기
                모델이 미리 적혀 있어요. 원하지 않으면 지우고 보내도 돼요.
              </Text>
            </DropdownItem>
          </Dropdown>
          {/* 공지사항·도움말 화면은 시안이 아직 없다 */}
          <MenuCard>
            <MenuRow label="공지사항" onPress={() => {}} />
            <MenuRow label="도움말" onPress={() => {}} />
          </MenuCard>
        </View>
      </ScrollView>
      <NoticeToast message={toast.message} aboveTabBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.palette["gray-1000"] },
  scroll: { paddingBottom: TAB_BAR_HEIGHT + tokens.spacing[24] },
  heading: { padding: tokens.spacing[20] },
  content: { gap: tokens.spacing[16], paddingHorizontal: tokens.spacing["side-margin"] },
});
