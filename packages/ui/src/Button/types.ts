/** 웹·앱 공통 props. Figma Btn(Length=Long): 가로를 꽉 채우는 52px 버튼. 플랫폼 전용 값은 각 구현 파일에서 확장한다. */
export type ButtonProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
};
