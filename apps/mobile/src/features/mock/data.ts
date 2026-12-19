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

export type MissionType = "singing" | "cat" | "pop" | "tree";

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
  singing: {
    title: "싱잉볼",
    description: "싱잉볼 소리를 들으며\n잠깐 숨을 골라 보세요.",
    duration: "10초",
    summary: "어두워지는 화면에서 싱잉볼 소리를 들어요",
    steps: [
      "① 화면이 천천히 어두워지면 소리에 귀 기울여요",
      "② 화면을 가볍게 누르면 싱잉볼이 한 번 더 울려요",
      "③ 화면이 다 어두워지면 끝나요",
    ],
  },
  cat: {
    title: "고양이 쓰다듬기",
    description: "고양이 등을 쓰다듬으며\n잠깐 쉬어 가세요.",
    duration: "30초",
    summary: "고양이 등을 쓰다듬고, 귀가 젖혀지면 멈춰요",
    steps: [
      "① 화면을 문질러 고양이 등을 쓰다듬어요",
      "② 귀가 뒤로 젖혀지면 손을 떼고 기다려요",
      "③ 냥펀치를 맞으면 끝나요",
    ],
  },
  pop: {
    title: "뽁뽁이",
    description: "뽁뽁이를 하나씩 터뜨리며\n머리를 비워 보세요.",
    duration: "30초",
    summary: "화면의 뽁뽁이를 하나씩 눌러 터뜨려요",
    steps: [
      "① 버블을 하나씩 눌러 터뜨려요",
      "② 잘 안 터지는 버블은 한 번 더 눌러요",
      "③ 모두 터뜨리면 끝나요",
    ],
  },
  tree: {
    title: "트리 꾸미기",
    description: "오너먼트를 튕겨\n트리를 꾸며 보세요.",
    duration: "30초",
    summary: "오너먼트를 위로 튕겨 트리에 걸어요",
    steps: [
      "① 아래의 오너먼트를 위로 튕겨요",
      "② 트리에 오너먼트 5개를 걸어요",
      "③ 트리가 밝아지면 끝나요",
    ],
  },
};

export const profile = {
  nickname: "그만바",
  provider: "카카오",
  daysTogether: 23,
};
