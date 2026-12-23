import { tokens } from "@team2/shared";
import { Icon } from "@team2/ui";
import { Image } from "expo-image";
import { StyleSheet } from "react-native";
import { useSettings } from "@/features/settings/SettingsProvider";

const DEFAULT_SIZE = 80;

/** 마이·계정 관리·닉네임 수정의 프로필 이미지. 직접 올린 사진이 없으면 시안 아바타 아이콘 */
export function ProfileAvatar({ size = DEFAULT_SIZE }: { size?: number }) {
  const { avatarUrl } = useSettings();
  if (!avatarUrl) return <Icon name="avatar" size={size} />;
  return (
    <Image
      source={{ uri: avatarUrl }}
      style={[styles.image, { width: size, height: size }]}
      contentFit="cover"
      accessibilityIgnoresInvertColors
    />
  );
}

const styles = StyleSheet.create({
  image: { borderRadius: tokens.radius.pill, backgroundColor: tokens.palette["gray-800"] },
});
