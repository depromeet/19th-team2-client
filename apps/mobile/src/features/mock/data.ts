// 스크린타임 연동 전까지 화면을 채우는 가짜 데이터. 실제 값으로 바꿀 때 이 파일만 교체한다.

export type MockApp = {
  id: string;
  name: string;
  /** 오늘 쓴 시간 (분) */
  todayMinutes: number;
};

export const recommendedApps: MockApp[] = [
  { id: "instagram", name: "인스타그램", todayMinutes: 75 },
  { id: "youtube", name: "유튜브", todayMinutes: 48 },
  { id: "tiktok", name: "틱톡", todayMinutes: 32 },
];

export const otherApps: MockApp[] = [
  { id: "webtoon", name: "네이버 웹툰", todayMinutes: 12 },
  { id: "x", name: "X", todayMinutes: 0 },
  { id: "naver-map", name: "네이버 지도", todayMinutes: 5 },
];

export const allApps = [...recommendedApps, ...otherApps];

export type Period = "day" | "week" | "month";

/** 기간별 제한 앱 사용 시간 (분) */
export const usageByPeriod: Record<Period, { label: string; range: string; minutes: number }> = {
  day: { label: "오늘", range: "2026년 12월 2일 (수)", minutes: 75 },
  week: { label: "이번 주", range: "이번 주 · 11월 23일 - 29일", minutes: 595 },
  month: { label: "11월", range: "2026년 11월 · 1일 - 30일", minutes: 2530 },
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

export const quizQuestions = [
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
];

export const profile = {
  nickname: "그만바",
  provider: "카카오",
  daysTogether: 23,
};
