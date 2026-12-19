// 권한 상태. 스크린타임·알림·만보기 연동 전이라 허용된 것으로 둔다. 연동할 때 이 파일만 실제 조회로 바꾼다.

export type Permission = {
  id: "screenTime" | "notifications" | "motion";
  title: string;
  description: string;
  required: boolean;
  granted: boolean;
};

export const permissions: Permission[] = [
  {
    id: "screenTime",
    title: "사용 시간 접근",
    description: "선택한 앱의 사용 시간을 확인해요.",
    required: true,
    granted: true,
  },
  {
    id: "notifications",
    title: "알림",
    description: "사용 시간과 미션을 알림으로 안내해요.",
    required: true,
    granted: true,
  },
  {
    id: "motion",
    title: "만보기",
    description: "미션을 진행할 때 사용해요.",
    required: false,
    granted: false,
  },
];

/** 마이 메인 "권한 관리" 값: 필수 권한이 모두 허용됐는지 */
export function permissionsGranted(): boolean {
  return permissions.every((p) => !p.required || p.granted);
}
