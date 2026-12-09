/**
 * primary: 메인 행동 (파랑, 최신 시안 기준으로 통일)
 * secondary: 모달의 취소 같은 보조 행동
 * outline: 삭제처럼 한 화면에 primary와 나란히 놓이는 행동
 */
export type ButtonVariant = "primary" | "secondary" | "outline";

/** 웹·앱 공통 props. Figma Btn: 가로를 꽉 채우는 52px 버튼. 플랫폼 전용 값은 각 구현 파일에서 확장한다. */
export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
};
