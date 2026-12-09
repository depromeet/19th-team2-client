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

export type MissionType = "quiz" | "breath" | "standup" | "flip";

export const missions: Record<
  MissionType,
  { title: string; description: string; duration: string; steps: string[] }
> = {
  quiz: {
    title: "상식 퀴즈",
    description: "짧은 상식 퀴즈를 풀면서\n잠시 다른 생각을 해 보세요.",
    duration: "1분",
    steps: ["화면에 나오는 질문을 읽어요", "보기 중 정답을 선택해요", "퀴즈 3문제를 맞히면 끝나요"],
  },
  breath: {
    title: "숨 쉬기",
    description: "30초면 끝나요. 화면의 원을 따라\n천천히 숨을 쉬어 보세요.",
    duration: "30초",
    steps: [
      "원이 커지면 4초 동안 들이쉬어요",
      "원이 멈추면 4초 동안 참아요",
      "원이 작아지면 4초 동안 내쉬어요",
    ],
  },
  standup: {
    title: "일어나기",
    description: "자리에서 일어나\n10걸음만 걸어 보세요.",
    duration: "1분",
    steps: ["자리에서 일어나요", "10걸음을 걸어요", "걸음 수는 자동으로 세요"],
  },
  flip: {
    title: "휴대폰 뒤집기",
    description: "30초면 끝나요.\n휴대폰을 뒤집고 30초만 쉬어 보세요.",
    duration: "30초",
    steps: ["화면이 바닥을 향하도록 뒤집어 주세요", "뒤집은 상태로 30초간 유지해 주세요"],
  },
};

/** 문제 풀. 미션마다 3문제를 무작위로 뽑는다 */
export const quizPool = [
  {
    question: "빛이 태양에서 지구까지\n오는 데 걸리는 시간은?",
    options: ["약 8초", "약 8분", "약 8시간", "약 8일"],
    answer: 1,
  },
  {
    question: "우리나라에서 가장\n높은 산은?",
    options: ["지리산", "설악산", "한라산", "백두산"],
    answer: 2,
  },
  {
    question: "물이 끓는 온도는\n몇 도일까요?",
    options: ["50도", "80도", "100도", "120도"],
    answer: 2,
  },
  {
    question: "태양계에서 가장\n큰 행성은?",
    options: ["지구", "토성", "목성", "해왕성"],
    answer: 2,
  },
  {
    question: "한글을 만든\n왕은?",
    options: ["태조", "세종대왕", "정조", "광개토대왕"],
    answer: 1,
  },
  {
    question: "1년은 며칠일까요?\n(윤년 제외)",
    options: ["360일", "364일", "365일", "366일"],
    answer: 2,
  },
];

export function pickQuiz(count = 3) {
  return [...quizPool].sort(() => Math.random() - 0.5).slice(0, count);
}

export const profile = {
  nickname: "그만바",
  provider: "카카오",
  daysTogether: 23,
};
