/** 관리하는 앱. 목업·Android·iOS가 같은 모양을 쓴다 */
export type TrackedApp = {
  /** Android는 패키지 이름, iOS는 앱마다 새로 만든 키, 목업은 고정 키 */
  id: string;
  /** iOS는 앱 이름을 읽을 수 없어 비어 있다. 화면에는 AppName이 시스템 Label로 그린다 */
  name: string;
  /** 목업은 번들 이미지, Android는 file:// 주소 */
  icon?: number | string;
  /** 아이콘이 없을 때 쓰는 색 */
  iconColor?: string;
  /** iOS 전용. react-native-device-activity 형식의 앱 하나짜리 선택 */
  selection?: string;
};

export type Authorization = "granted" | "denied" | "notDetermined";
