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

export const recommendedApps: MockApp[] = [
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
];

export const otherApps: MockApp[] = [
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

export const allApps = [...recommendedApps, ...otherApps];

export type Period = "day" | "week" | "month";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 오늘 날짜 기준으로 기간 이름과 범위를 만든다 */
export function periodInfo(period: Period, today = new Date()) {
  const y = today.getFullYear();
  const m = today.getMonth() + 1;
  if (period === "day") {
    return {
      label: "오늘",
      range: `${y}년 ${m}월 ${today.getDate()}일 (${WEEKDAYS[today.getDay()]})`,
    };
  }
  if (period === "week") {
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return {
      label: "이번 주",
      range: `이번 주 · ${start.getMonth() + 1}월 ${start.getDate()}일 - ${end.getMonth() + 1}월 ${end.getDate()}일`,
    };
  }
  const last = new Date(y, m, 0).getDate();
  return { label: `${m}월`, range: `${y}년 ${m}월 · 1일 - ${last}일` };
}

/** 기간별 제한 앱 사용 시간 (분). 새로고침하면 조금씩 늘어난 값을 돌려준다. */
export const usageByPeriod: Record<Period, number> = {
  day: 75,
  week: 595,
  month: 2530,
};

export type MissionType = "rest" | "typing" | "walk";

export const missions: Record<
  MissionType,
  {
    title: string;
    description: string;
    duration: string;
    summary: string;
    /** 미션 시작 시트의 진행 순서. 시안은 자리표시 문장뿐이라 임시 문구다 */
    steps: string[];
  }
> = {
  rest: {
    title: "10초 쉬기",
    description: "휴대폰을 내려놓고\n10초만 쉬어 가세요.",
    duration: "10초",
    summary: "원이 숨 쉬는 동안 10초를 기다려요",
    steps: [
      "① 휴대폰을 내려놓고 편하게 앉아요",
      "② 원이 커지고 작아지는 대로 숨 쉬어요",
      "③ 10초가 지나면 끝나요",
    ],
  },
  typing: {
    title: "문장 따라 쓰기",
    description: "화면에 뜨는 문장을\n그대로 따라 입력해 보세요.",
    duration: "30초",
    summary: "화면에 뜨는 문장을 따라 입력해요",
    steps: [
      "① 화면에 뜬 문장을 읽어요",
      "② 같은 문장을 그대로 입력해요",
      "③ 띄어쓰기는 달라도 괜찮아요",
    ],
  },
  walk: {
    title: "10걸음 걷기",
    description: "자리에서 일어나\n10걸음만 걸어 보세요.",
    duration: "30초",
    summary: "걸음 수는 만보기가 자동으로 세요",
    steps: ["① 자리에서 일어나요", "② 휴대폰을 들고 10걸음 걸어요", "③ 걸음 수는 만보기가 세요"],
  },
};

/** 문장 따라 쓰기 미션의 문장. 줄바꿈은 화면 배치용이고 입력에서는 띄어쓰기·줄바꿈을 따지지 않는다 */
export const typingQuotes: { lines: string[]; author?: string }[] = [
  { lines: ["짧은 인생은", "시간 낭비에 의해", "더욱 짧아진다."], author: "새뮤얼 존슨" },
  {
    lines: [
      "그대는 인생을",
      "사랑하는가?",
      "그렇다면 시간을",
      "낭비하지 말라",
      "시간은 인생을",
      "구성한 재료니까",
    ],
    author: "벤자민 프랭클린",
  },
  { lines: ["하루 3시간의", "무의미한 스크롤은", "1년 뒤", "1095시간의", "후회로 돌아온다"] },
  { lines: ["당신이 아낀", "그 시간으로", "진짜 당신을", "채우세요"] },
];

export const profile = {
  nickname: "그만바",
  provider: "카카오",
  daysTogether: 23,
};
