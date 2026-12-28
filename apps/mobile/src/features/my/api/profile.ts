import "@/api/client";
import {
  completeAvatarUpload,
  createAvatarUpload,
  getProfile,
  listDefaultAvatars,
  updateProfile,
} from "@/api/generated/sdk.gen";
import type { DefaultAvatarResponse, MemberProfileResponse } from "@/api/generated/types.gen";
import { ApiError, unwrap } from "@/api/unwrap";

export type Profile = {
  nickname: string;
  hourlyRateKrw: number;
  /** 직접 올린 사진만. 기본 이미지는 시안 아바타 아이콘으로 그린다 */
  avatarUrl?: string;
  /** 가입한 시각 (ISO, UTC) */
  joinedAt?: string;
};

// 서버 기본 이미지는 아직 자리표시 주소라, 직접 올린 사진(upload_ 접두어)만 화면에 쓴다
const UPLOADED_AVATAR = /^upload_/;

const toProfile = (profile: MemberProfileResponse): Profile => ({
  nickname: profile.nickname,
  hourlyRateKrw: profile.hourlyRateKrw,
  avatarUrl: UPLOADED_AVATAR.test(profile.avatarId) ? profile.avatarUrl : undefined,
  joinedAt: profile.createdAt,
});

export async function fetchProfile(): Promise<Profile> {
  return toProfile(await unwrap(getProfile()));
}

/** 닉네임·시급 중 바뀐 것만 보낸다. 서버 닉네임 규칙은 공백 아닌 1~20자 */
export async function saveProfile(patch: {
  nickname?: string;
  hourlyRateKrw?: number;
}): Promise<Profile> {
  return toProfile(await unwrap(updateProfile({ body: patch })));
}

export async function fetchDefaultAvatars(): Promise<DefaultAvatarResponse[]> {
  return unwrap(listDefaultAvatars());
}

export async function selectDefaultAvatar(avatarId: string): Promise<Profile> {
  return toProfile(await unwrap(updateProfile({ body: { avatarId } })));
}

/**
 * 프로필 사진을 올린다: 업로드 주소 발급 → S3에 PUT → 확정.
 * 서버는 긴 변 1,024px 이하, 5MB 이하 JPEG만 받는다. 크기 맞추기와 SHA-256(Base64) 계산은 호출하는 쪽이 한다.
 */
export async function uploadAvatar({
  uri,
  contentLength,
  checksumSha256,
}: {
  /** 변환을 마친 JPEG 파일 주소 (file://) */
  uri: string;
  contentLength: number;
  checksumSha256: string;
}): Promise<Profile> {
  const upload = await unwrap(createAvatarUpload({ body: { contentLength, checksumSha256 } }));
  const file = await (await fetch(uri)).blob();
  const put = await fetch(upload.uploadUrl, { method: "PUT", headers: upload.headers, body: file });
  if (!put.ok) throw new ApiError(put.status, "AVATAR_UPLOAD_FAILED", "사진을 올리지 못했어요");
  return toProfile(await unwrap(completeAvatarUpload({ path: { uploadId: upload.uploadId } })));
}
