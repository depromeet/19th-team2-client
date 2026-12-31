# 19th-team2-client

디프만 19기 2팀 프론트엔드 — **pauz**: 다른 앱에 흘려보낸 시간을 내 시급으로 바꿔 보여 주고, 정해 둔 시간이 지나면 짧은 미션으로 잠깐 멈추게 하는 앱

- 앱(`apps/mobile`): Expo로 만드는 pauz 본체. 지금 개발의 중심이다.
- 웹(`apps/web`): **역할 미정.** Next.js 뼈대(빈 화면, 토큰, Provider)만 있다. 역할이 정해지면 이 문서와 `AGENTS.md`를 갱신한다.
- UT(`apps/ut`): 11/28 UT용 정적 페이지. UT가 끝나면 지운다 ([apps/ut/README.md](apps/ut/README.md)).

## 기술 스택

| 항목            | 선택                                    | 이유                                                                    |
| --------------- | --------------------------------------- | ----------------------------------------------------------------------- |
| 앱              | Expo SDK 58 + Expo Router               | 스크린타임·라이브 액티비티 등 네이티브 기능을 config plugin으로 다룬다  |
| 웹              | Next.js 16 (App Router) + TypeScript    | 역할은 미정. 웹이 필요해지면 Server Component·OG 메타데이터를 바로 쓴다 |
| 패키지 매니저   | pnpm                                    |                                                                         |
| 스타일          | 앱 `StyleSheet` + 토큰 / 웹 Tailwind v4 | 같은 디자인 토큰(`@team2/shared`)을 양쪽에서 쓴다                       |
| 서버 상태       | TanStack Query v5 (웹)                  | 앱은 서버 연동 전이라 아직 없음                                         |
| 클라이언트 상태 | 전역 상태 라이브러리 없음               | 앱 설정은 React Context(`SettingsProvider`), 웹은 `useState`/URL        |
| 린트·포맷       | Biome                                   | 도구·설정이 하나. Tailwind 클래스 정렬도 Biome 규칙으로 처리            |
| 테스트          | Vitest + Testing Library                | 웹, `@team2/shared`, `@team2/ui`                                        |
| 배포            | 앱 EAS / 웹 Vercel                      | 웹은 브랜치마다 Preview URL (아래 [CI](#ci))                            |
| 레포            | pnpm workspace 모노레포                 | `apps/mobile`, `apps/web`, `packages/shared`, `packages/ui`             |

## 시작하기

```bash
corepack enable          # pnpm 버전은 package.json의 packageManager로 고정
pnpm install             # pre-commit·pre-push 훅(husky)도 함께 설치됨
pnpm dev:mobile          # 앱 (Expo Go 앱으로 QR 스캔, 또는 i / a 키로 시뮬레이터)
pnpm dev                 # 웹 (http://localhost:3000)
```

VS Code는 추천 확장(Biome, Tailwind CSS IntelliSense)을 설치하면 저장 시 자동 포맷됩니다.

| 명령              | 설명                                                    |
| ----------------- | ------------------------------------------------------- |
| `pnpm dev:mobile` | 앱 개발 서버 (Expo Go)                                  |
| `pnpm dev`        | 웹 개발 서버                                            |
| `pnpm check`      | typecheck + Biome 검사 + 테스트 (PR 전 필수, CI와 동일) |
| `pnpm lint:fix`   | 포맷·import 정렬·Tailwind 클래스 정렬 자동 수정         |
| `pnpm build`      | 웹 프로덕션 빌드                                        |

### 앱 개발 환경 (iOS 실기기)

스크린타임·라이브 액티비티·카카오/Apple 로그인은 **Expo Go와 시뮬레이터에서 동작하지 않습니다.**
UI만 만들 때는 Expo Go로 충분하고, 네이티브 기능을 만질 때는 실기기 dev build가 필요합니다.

```bash
cd apps/mobile
cp .env.example .env     # APPLE_TEAM_ID, KAKAO_NATIVE_APP_KEY 채우기 (비우면 해당 기능 없이 빌드)
pnpm ios --device        # = expo run:ios --device. ios/를 생성(prebuild)하고 Xcode로 빌드해 아이폰에 설치
```

- 처음 한 번 `sudo xcodebuild -license accept`와 Xcode에서 Apple 계정 로그인이 필요합니다. 라이선스에 동의하지 않으면 시뮬레이터 실행과 `brew install`도 막힙니다.
- 앱 기본 정보(이름, 번들 ID, 아이콘, 스플래시)는 `app.json`, 환경 변수에 따라 바뀌는 플러그인·App Group은 `app.config.ts`에서 정합니다.
  `ios/`, `android/`, `targets/`는 생성물이라 커밋하지 않습니다.
- **Family Controls(스크린타임) 배포 권한은 Apple 승인 전까지** EAS 빌드(dev client 포함)가 안 되고 로컬 Xcode 빌드만 됩니다.
  승인은 앱 + 확장 3개(`.ActivityMonitor`, `.ShieldAction`, `.ShieldConfiguration`) 번들 ID 모두 받아야 합니다.
- 승인 후: `eas build --profile development-device --platform ios` (실기기), `development`는 시뮬레이터용.

| 기능 (노션 명세)     | 라이브러리                                                               |
| -------------------- | ------------------------------------------------------------------------ |
| 스크린타임 (iOS)     | `react-native-device-activity` + 로컬 모듈 `modules/pauz-screen-time`    |
| 스크린타임 (Android) | 로컬 모듈 `modules/pauz-screen-time` (UsageStatsManager)                 |
| 라이브 액티비티·위젯 | `expo-widgets`                                                           |
| 소셜 로그인          | `expo-apple-authentication`, `@react-native-kakao/user`                  |
| 미션 알림            | `expo-notifications`                                                     |
| 브이하기 미션        | `react-native-webview`(손 인식 페이지) / `expo-camera`(권한)             |
| 미션 그림·소리       | `@shopify/react-native-skia` / `expo-audio`                              |
| 영수증 이미지 저장   | `@shopify/react-native-skia` / `expo-file-system` / `expo-media-library` |
| 토큰 / 설정 저장     | `expo-secure-store` / `@react-native-async-storage/async-storage`        |

## 폴더 구조

```
apps/
  mobile/               # Expo 앱 (pauz)
  web/                  # Next.js (역할 미정, Vercel 배포 · Root Directory = apps/web)
  ut/                   # UT용 정적 페이지 (워크스페이스 패키지 아님, UT 후 삭제)
packages/
  shared/               # @team2/shared — 디자인 토큰, 금액·시간 계산 (React/RN 의존 없음)
  ui/                   # @team2/ui — 웹·앱 공용 컴포넌트
    src/Button/
      types.ts          # 웹·앱 공통 props
      Button.tsx        # 웹 (button + Tailwind)  ← Next가 선택
      Button.native.tsx # 앱 (Pressable)          ← Metro가 선택
```

- 디자인 토큰 원본은 `packages/shared/src/tokens.ts`. 웹 `globals.css`의 `@theme`도 같은 값이어야 하고, 어긋나면 웹 테스트가 실패합니다.
- 웹에는 react-native-web을 쓰지 않습니다. 웹 첫 로딩과 Server Component를 지키기 위해서입니다.

### packages

| 패키지          | 내용                                                                                                                  |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| `@team2/shared` | `tokens`(색 palette·semantic, 글자 스타일, 간격, 반경, 그림자), `costOf`·`formatWon`·`formatDuration`, `MINIMUM_WAGE` |
| `@team2/ui`     | `Text`(variant = Figma 글자 스타일), `Button`, `Icon`, `SelectCard`. 앱 전용 컴포넌트는 `apps/mobile/src/components`  |

- 글자는 `Text`의 `variant`로만 정합니다 (크기·행간·자간 직접 지정 금지). 색은 semantic(`fg-*`/`bg-*`/`border-*`)을 먼저 씁니다.
- 토큰에 없는 색이 시안에 있으면(예: 다이내믹 아일랜드 같은 시스템 UI) 쓰는 파일에 상수로 두고 이유를 주석으로 남깁니다.

### apps/mobile

```
src/
  app/                    # Expo Router 라우트. 화면 조합만, 로직은 features로
    _layout.tsx           # 폰트 로드, SettingsProvider, 루트 Stack (미션 화면 전환 옵션)
    index.tsx             # 시작 지점 → /splash
    (onboarding)/         # splash → login → permissions → select-apps → hourly-wage → done (+ 약관·처리방침)
    (tabs)/               # dashboard(홈) · apps · missions · my + 미션 알림 배너
    receipt.tsx           # 오늘의 영수증. 홈의 영수증 카드에서 펼친다
    app-limit/            # 관리 앱 상세([id]). 앱 추가는 앱 관리·온보딩에서 AppPicker로 바로 한다
    mission/              # singing(싱잉볼) · cat(고양이 쓰다듬기) · pop(뽁뽁이) · tree(트리 꾸미기) · v(브이하기) · rest(10초 쉬기) · start(알림에서 들어오는 자리)
  components/             # 도메인 무관 앱 공용 UI (Screen, DetailNav, ActionButton, Toggle, Dialog, motion.ts ...)
  features/
    settings/             # SettingsProvider(시급·관리 앱·미션 기록), dayCost(시급을 바꾼 날의 금액), WageField(시급 입력칸)
    onboarding/           # 온보딩 공통 머리글(단계 막대·로고), 끝낸 단계 기억
    app-limit/            # AppCard, IntervalPickerSheet(알림 주기 휠), 정렬·토스트 문구
    mission/              # MissionShell(미션 공통 틀), openMission. missions/에 미션별 그리기(Skia)·소리
    receipt/              # ReceiptPaper(영수증 한 장), saveReceipt(이미지로 저장), 사진 추가 권한
    screen-time/          # 스크린타임 공통 인터페이스(권한·앱 선택·오늘 사용 시간·알림 감시)와 훅
    mock/                 # 서버 연동 전 가짜 데이터. 네이티브 모듈이 없는 Expo Go에서는 스크린타임도 이걸로 대신한다
  hooks/                  # useCountUp 등
assets/images/            # 앱 아이콘, 로고, 화면 그림
assets/missions/          # 미션 그림·영상·효과음
modules/pauz-screen-time/ # 로컬 Expo 모듈. Android: 사용 시간·설치 앱·알림 감시 서비스, iOS: 앱 선택 나누기·앱 이름/아이콘 뷰
targets/                  # (생성물) 스크린타임 확장 3개 — react-native-device-activity가 만든다
```

**화면 흐름**: `index` → 온보딩(스플래시·로그인·권한·관리 앱 선택·시급·완료) → 탭(홈·앱·미션·마이).
탭 화면 위에 미션 알림(`MissionNotification`)이 뜨고, 누르면 전체 미션 중 직전에 한 것을 뺀 하나가 아래에서 올라옵니다.

**상태와 데이터**

- 설정은 `SettingsProvider`(React Context)에서 듭니다. 관리 앱·알림 주기·시급은 AsyncStorage에 저장해 앱을 다시 켜도 남습니다. 온보딩도 멈춘 단계부터 이어집니다.
- 스크린타임은 `features/screen-time/screenTime.ts` 하나로 읽습니다. `screenTimeMode`가 `android`·`ios`·`mock` 중 무엇인지에 따라 구현이 바뀌고, 화면은 모릅니다.
  - Android: 사용 정보 접근 권한(설정 화면에서 켬)으로 오늘 사용 시간을 읽고, 포그라운드 서비스가 30초마다 알림 주기 도달을 확인해 알림을 보냅니다. 알림을 누르면 `/mission/start` 딥링크로 미션이 열립니다.
  - iOS: 앱이 사용 시간·앱 이름을 읽을 수 없습니다. 사용 시간은 "N분 사용" 이벤트가 울린 기록으로 추정하고, 알림은 확장(ActivityMonitor)이 보냅니다. 앱 이름·아이콘은 `AppIcon`·`AppName`이 시스템 Label로 그립니다.
  - mock: Expo Go처럼 네이티브 모듈이 없을 때. 예시 앱과 `features/mock` 사용 시간을 씁니다.
- 로컬 모듈은 Expo Go에 없어서, 실제 스크린타임은 개발 빌드(`pnpm android`, `pnpm ios --device`)에서만 확인할 수 있습니다.
- 오늘 금액은 `useTodayUsage()`에서 읽고 `formatWon`으로 보여 줍니다. 시급을 바꾸면 그전에 쓴 시간은 옛 시급으로 남습니다(`dayCost`).
- 사용 시간은 앱을 등록하기 전에 쓴 것까지 오늘 자정부터 셉니다. 단, iOS 17.3 이하는 등록 전 사용 시간을 읽을 수 없어 등록한 뒤부터 셉니다.
- 등록하거나 알림 주기를 바꾸기 전에 이미 지난 알림은 보내지 않고, 하루 알림은 앱마다 최대 48번입니다 (두 OS 공통).

**미션**

- 미션 종류는 `features/mock/data.ts`의 `MissionType`과 `missions`(제목·소요 시간·요약·진행 순서)에서 정합니다.
- 화면은 `app/mission/<type>.tsx` 하나씩이고, 모두 `MissionShell`로 감쌉니다. `MissionShell`이 맡는 것:
  - 위: "오늘의 낭비" 금액과 닫기(X)
  - 시작 시트: 미션 설명과 "미션 바꾸기". 시작하기를 눌러야 미션 본문이 만들어진다
  - 종료 시트: 오늘 금액과 다음 알림 때의 금액, "{앱} 그만하기"·"계속 사용하기"
  - 기록: 닫기·Android 뒤로가기는 "계속 사용", 그만하기는 "멈추기"로 `recordMission`에 남김
- 미션 본문은 화면 전체를 채우고, `useMissionStage()`로 마쳤는지(`done`)를 읽고 끝나면 `complete()`를 부릅니다. 화면을 본 시간으로 끝나는 미션은 `useWatchedTime`을 씁니다.
- 고양이·뽁뽁이·트리는 핸드오프 HTML의 canvas 그리기를 `features/mission/missions/*Game.ts`에 Skia로 옮긴 것입니다. 수치는 원본과 같게 둡니다.
- 브이하기는 손 인식(MediaPipe Hands)이 웹용이라 핸드오프 HTML을 WebView로 띄웁니다(`missions/vPage.ts`). 라이브러리를 jsDelivr에서 받아 인터넷이 필요합니다. 카메라 권한은 시작하기·체험하기를 누를 때 `ensureCamera()`로 확인하고, 카메라나 라이브러리를 쓸 수 없으면 다른 미션으로 바꿉니다.
- 미션 탭의 카드 그림(`assets/images/missions/library/<type>.webp`)과 상세 시트 그림(`preview/<type>.webp`)은 Figma에서 내보낸 것입니다.
- 미션은 `openMission(type, { preview })`로 엽니다. 미션 탭의 "체험하기"는 `preview`라 기록하지 않고, 끝나면 다시하기·확인 시트가 뜹니다.
- 루트 Stack에서 미션 화면은 아래에서 올라오고 쓸어 닫기를 막습니다 (닫기·그만하기로만 끝나야 결과가 기록되므로).
- 새 미션을 추가할 때: `MissionType`·`missions`에 항목 추가 → `app/mission/<type>.tsx` 작성 → `MissionShell`의 `routes`와 `_layout.tsx`의 `missionScreens`에 등록.

**영수증**

- 오늘 쓴 앱 전부(등록 해제한 앱 포함)를 보여 줍니다. 발행 시각은 화면을 연 시각입니다.
- 저장할 이미지는 화면 뒤에 전체 영수증을 한 장 더 그려 두고 뜹니다. 화면의 영수증은 스크롤에 잘려 있기 때문입니다.
- 사진 권한은 iOS에서 처음 저장할 때 "추가만" 묻습니다. Android 11부터는 권한 없이 저장하고, 10은 쓰기 권한을 묻고, 9 이하는 지원하지 않습니다.
- `expo-media-library`를 쓰므로 이 기능이 들어오기 전에 만든 개발 빌드는 다시 만들어야 합니다.

**모션**: 공통 곡선·길이는 `components/motion.ts`(짧은 ease-out, 튕기는 스프링은 쓰지 않음). 미션 화면은 프로토타입 기준 곡선 `MISSION_EASE`(`cubic-bezier(0.23, 1, 0.32, 1)`)를 씁니다. 미션 화면은 `useReducedMotion()`이 켜져 있으면 위치·크기 변화를 빼고 투명도만 바꿉니다.

**네이티브 확장**: 위젯·라이브 액티비티(`expo-widgets`)와 스크린타임 확장(`react-native-device-activity`)이 같은 App Group(`group.cloud.pauz.mobile`)으로 데이터를 주고받습니다. App Group은 `app.config.ts` 한 곳에서 정합니다.

### apps/web

```
src/
  app/                  # 라우트 전용 (page, layout, loading, error). 조합만 하고 로직은 features로
    providers.tsx       # QueryClientProvider 등 클라이언트 Provider
    globals.css         # Tailwind @theme (= @team2/shared 토큰, globals.test.ts가 검사)
  components/ui/        # 도메인과 무관한 공용 UI
  features/<domain>/    # 도메인별 모듈
    components/         # 이 도메인에서만 쓰는 컴포넌트
    api/                # fetch 함수, queryOptions, server actions
    hooks/              # 이 도메인 전용 훅
    types.ts
  lib/                  # 공용 유틸, 상수, 설정 (queryClient.ts, cn.ts ...)
  test/                 # 테스트 setup
```

- import는 `@/` 별칭 사용. `../../` 같은 상위 상대경로는 Biome가 막습니다 (앱도 같음).
- 한 도메인에서만 쓰던 것이 다른 도메인에서도 필요해지면 `components/ui` 또는 `lib`으로, 앱과도 함께 쓰면 `packages/`로 옮깁니다.

## 네이밍

| 대상          | 규칙                        | 예                                                  |
| ------------- | --------------------------- | --------------------------------------------------- |
| 컴포넌트 파일 | PascalCase, named export    | `MissionShell.tsx` → `export function MissionShell` |
| 라우트 파일   | 라우터 규칙, default export | 웹 `page.tsx`, 앱 `app/mission/cat.tsx`             |
| 훅            | `use` + camelCase           | `useCountUp.ts`                                     |
| 유틸          | camelCase                   | `screenTime.ts`                                     |
| 도메인 폴더   | kebab-case                  | `features/app-limit/`                               |
| 테스트        | 대상 옆 `*.test.ts(x)`      | `money.test.ts`                                     |
| props 타입    | `컴포넌트명Props`           | `type MissionShellProps = {...}`                    |

## CI

| 워크플로             | 하는 일                                                                                                                      |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml` branch-name | PR 브랜치 이름 규칙 검사                                                                                                     |
| `ci.yml` check       | `pnpm check`(전체 typecheck·Biome·테스트) + 웹 빌드                                                                          |
| `ci.yml` mobile      | `expo-doctor`(SDK 기대 버전과 맞는지) + `expo export`(번들이 만들어지는지)                                                   |
| `mirror.yml`         | 모든 브랜치를 개인 계정 미러 레포로 push. Vercel Hobby가 org private 레포를 배포하지 못해 미러에 연결해 Preview URL을 만든다 |

- `expo-doctor`가 실패하면 보통 Expo가 SDK 패치 버전을 올린 것입니다. `apps/mobile`에서 `pnpm exec expo install --fix`로 맞추고, 여러 패키지가 함께 쓰는 버전(react-native 등)은 `pnpm-workspace.yaml`의 `catalog:`에 반영합니다.

## 협업 규칙

- **브랜치**: `main` 하나 + 기능 브랜치. `feat/설명`, `fix/설명`, `chore/설명`, `docs/설명`, `refactor/설명`
  - 소문자 kebab-case. 이슈 번호는 `feat/12-mission-walk`처럼 접두어 뒤에 붙입니다.
  - `pre-push` 훅과 CI(`branch-name` job)가 이름을 검사하고, 훅은 `main`으로의 직접 push를 막습니다.
- **병합**: PR로만, squash merge, 승인 1명 이상
- **커밋**: `feat:` `fix:` `chore:` `docs:` `refactor:` 접두어 — `git commit`(에디터)을 실행하면 `.gitmessage` 템플릿이 열립니다 (`pnpm install` 때 자동 설정)
- **PR**: 템플릿(무엇을 / 왜 / 확인 방법 / 스크린샷) 작성
- **리뷰**: 요청 후 24시간 안에
- **디자인 기준**: Figma HandOff 시안이 기준입니다. 프로토타입·구현과 시안이 다르면 시안에 맞추고, 시안이 낡았으면 디자이너에게 갱신을 요청합니다.

## AI 에이전트 (Claude Code / Codex)

두 도구가 **같은 규칙과 스킬**을 쓰도록 구성되어 있습니다.

| 파일                    | 대상        | 역할                                                     |
| ----------------------- | ----------- | -------------------------------------------------------- |
| `AGENTS.md`             | 공통 (원본) | 제품 맥락, 스택, 명령어, 구조, 컨벤션, 에이전트 규칙     |
| `CLAUDE.md`             | Claude Code | `@AGENTS.md` import + Claude 전용 메모                   |
| `.agents/skills/`       | 공통 (원본) | 팀 스킬: `verify`, `new-component`, `create-pr`          |
| `.claude/skills`        | Claude Code | → `.agents/skills` 심볼릭 링크                           |
| `.claude/settings.json` | Claude Code | 권한 allow/deny, 편집 후 Biome 포맷 hook                 |
| `.codex/config.toml`    | Codex       | 승인/샌드박스 정책 (Codex에서 이 repo를 trust 해야 적용) |

규칙 변경은 `AGENTS.md`, 스킬 추가는 `.agents/skills/<name>/SKILL.md`에만 하면 두 도구에 모두 반영됩니다.
개인 설정은 `.claude/settings.local.json`, `CLAUDE.local.md`, `~/.codex/config.toml`에 두세요 (커밋 안 됨).

> Windows 사용자는 심볼릭 링크를 위해 `git config core.symlinks true` 후 클론하세요.
