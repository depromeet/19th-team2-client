// 스크린타임 연동 전까지 화면을 채우는 가짜 데이터. 실제 값으로 바꿀 때 이 파일만 교체한다.

export type MockApp = {
  id: string;
  name: string;
  /** 오늘 쓴 시간 (분) */
  todayMinutes: number;
  /**
   * 앱 아이콘 대신 쓰는 색. 스크린타임 연동 후 실제 아이콘으로 바뀌므로 디자인 토큰이 아닌 데이터로 둔다.
   */
  iconColor: string;
  /**
   * 앱 아이콘. Instagram·YouTube·X는 Figma HandOff 원본, 나머지는 Simple Icons(CC0) 로고로 만든 것.
   * 없으면 색 + 첫 글자로 대신한다.
   */
  icon?: number;
};

export const allApps: MockApp[] = [
  {
    id: "instagram",
    name: "인스타그램",
    todayMinutes: 75,
    iconColor: "#E1306C",
    icon: require("../../../assets/images/apps/instagram.png"),
  },
  {
    id: "youtube",
    name: "유튜브",
    todayMinutes: 48,
    iconColor: "#FF0000",
    icon: require("../../../assets/images/apps/youtube.png"),
  },
  {
    id: "tiktok",
    name: "틱톡",
    todayMinutes: 32,
    iconColor: "#111111",
    icon: require("../../../assets/images/apps/tiktok.svg"),
  },
  {
    id: "webtoon",
    name: "네이버 웹툰",
    todayMinutes: 12,
    iconColor: "#00DC64",
    icon: require("../../../assets/images/apps/webtoon.svg"),
  },
  {
    id: "x",
    name: "X",
    todayMinutes: 0,
    iconColor: "#000000",
    icon: require("../../../assets/images/apps/x.png"),
  },
  {
    id: "naver-map",
    name: "네이버 지도",
    todayMinutes: 5,
    iconColor: "#03C75A",
    icon: require("../../../assets/images/apps/naver-map.svg"),
  },
  {
    id: "netflix",
    name: "넷플릭스",
    todayMinutes: 41,
    iconColor: "#E50914",
    icon: require("../../../assets/images/apps/netflix.svg"),
  },
  {
    id: "kakaotalk",
    name: "카카오톡",
    todayMinutes: 26,
    iconColor: "#FEE500",
    icon: require("../../../assets/images/apps/kakaotalk.svg"),
  },
];

/** 어제 같은 시각까지 쓴 시간 (분). 홈의 "어제보다 N원" 비교에 쓴다 */
export const mockYesterdayMinutes = 50;

export type MissionType = "singing" | "cat" | "pop" | "tree" | "v" | "rest";

export const missions: Record<
  MissionType,
  {
    title: string;
    /** 예상 소요 시간 (초) */
    seconds: number;
    /** 미션 시작 시트의 설명 */
    summary: string;
    /** 미션 상세(체험) 시트의 설명. 시안이 시작 시트와 다르게 적혀 있다 */
    previewSummary: string;
    /** 미션 시작 시트의 진행 순서 */
    steps: string[];
  }
> = {
  cat: {
    title: "고양이 쓰다듬기",
    seconds: 15,
    summary: "고양이를 쓰다듬으며 잠시 여유를 느껴 보세요",
    previewSummary: "고양이를 쓰다듬으며 잠시 여유를 느껴보세요",
    steps: [
      "① 고양이 등을 부드럽게 쓰다듬어 주세요",
      "② 고양이가 가끔 귀를 젖히고 으르렁거려요",
      "③ 냥펀치를 맞으면 미션이 끝나요",
    ],
  },
  singing: {
    title: "싱잉볼 두드리기",
    seconds: 8,
    summary: "싱잉볼의 울림에 집중하며 마음을 가라앉혀 보세요",
    previewSummary: "울림에 집중하며 마음을 가라앉혀 보세요",
    steps: [
      "① 싱잉볼을 가볍게 두드려 주세요",
      "② 퍼지는 울림에 집중해 주세요",
      "③ 정해진 시간 동안 자유롭게 두드려 주세요",
    ],
  },
  pop: {
    title: "뽁뽁이 터뜨리기",
    seconds: 30,
    summary: "뽁뽁이를 터뜨리며 긴장을 풀어 보세요",
    previewSummary: "뽁뽁이를 터뜨리며 쌓인 긴장을 풀어보세요",
    steps: [
      "① 화면 속 뽁뽁이를 눌러 주세요",
      "② 자유롭게 하나씩 터뜨려 주세요",
      "③ 모든 뽁뽁이를 터뜨리면 완료돼요",
    ],
  },
  v: {
    title: "브이하기",
    seconds: 3,
    summary: "잠시 손의 움직임에 집중해 보세요",
    previewSummary: "잠깐 화면에서 벗어나 손의 움직임에 집중해 보세요",
    steps: [
      "① 카메라에 손을 보여 주세요",
      "② 검지와 중지를 펴서 브이를 만들어 주세요",
      "③ 브이 자세를 3초간 유지하면 완료돼요",
    ],
  },
  tree: {
    title: "트리 꾸미기",
    seconds: 15,
    summary: "트리를 꾸미며 잠시 기분을 환기해 보세요",
    previewSummary: "트리를 꾸미며 잠시 기분을 환기해 보세요",
    steps: [
      "① 오너먼트를 위로 튕겨 주세요",
      "② 오너먼트를 트리에 달아 주세요",
      "③ 오너먼트 5개를 모두 달면 완료돼요",
    ],
  },
  rest: {
    title: "10초 쉬기",
    seconds: 10,
    summary: "10초 동안 아무것도 하지 않고 쉬어 보세요",
    previewSummary: "10초 동안 온전히 나에게 집중해 보세요",
    steps: [
      "① 휴대폰을 앞에 내려놓아 주세요",
      "② 천천히 숨을 들이마시고 내쉬어 주세요",
      "③ 숫자가 0이 될 때까지 편하게 쉬어 주세요",
    ],
  },
};

/** 미션 목록에 보이는 순서이기도 하다 (ver 1.0.4 시안) */
export const missionTypes = Object.keys(missions) as MissionType[];

export const profile = {
  nickname: "그만바",
};
