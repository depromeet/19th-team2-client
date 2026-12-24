<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


# 19th-team2-client — Agent Guide

이 파일이 **AI 에이전트 공통 규칙의 단일 원본(single source of truth)** 입니다.
Codex는 이 파일을 직접 읽고, Claude Code는 `CLAUDE.md`에서 `@AGENTS.md`로 불러옵니다.
규칙을 바꿀 땐 이 파일만 수정하세요. 도구 전용 설정만 `CLAUDE.md` / `.codex/`에 둡니다.
폴더 구조·네이밍의 상세 설명은 `README.md`에 있습니다.

## 제품 맥락

- 제품은 **pauz** 앱(`apps/mobile`, Expo): 다른 앱에 쓴 시간을 내 시급으로 바꿔 보여 주고,
  정해 둔 시간이 지나면 짧은 미션(싱잉볼·고양이 쓰다듬기·뽁뽁이·트리 꾸미기·브이하기·10초 쉬기)으로 잠깐 멈추게 한다.
- 디자인 기준은 **Figma HandOff 시안**이다. 프로토타입·기존 구현과 시안이 다르면 시안에 맞춘다.
  시안이 낡았거나(예: 예전 미션) 디자인 시스템에 없는 값이면 임의로 정하지 말고 사용자에게 알린다.
- 웹(`apps/web`)은 **역할 미정**이다. Next.js 뼈대만 있고, 역할이 정해지면 이 절을 갱신한다.
  웹을 만들게 되면 공개 진입 페이지는 Server Component + `generateMetadata`(OG)로 만들고, 배포는 Vercel(브랜치마다 Preview URL).
- 웹과 앱은 **로직·타입·토큰·컴포넌트 props를 공유**하고, 렌더링만 플랫폼별로 나눈다.
  웹에는 react-native-web을 넣지 않는다 (웹 JS·RSC 비용 때문).
- 앱 설정은 `SettingsProvider`(기기 저장 + 서버 동기화), 사용 시간은 `useTodayUsage`에서만 읽는다.
  Expo Go에는 스크린타임 모듈이 없어 `features/mock`이 대신한다. 화면은 어느 쪽인지 모르게 둔다.

## Stack

pnpm workspace 모노레포.

| 경로              | 내용                                                                  |
| ----------------- | --------------------------------------------------------------------- |
| `apps/web`        | Next.js 웹 (Vercel 배포)                                              |
| `apps/mobile`     | Expo SDK 58 + Expo Router 앱                                          |
| `packages/shared` | `@team2/shared` — 타입, API·queryOptions, 유틸, 디자인 토큰 (UI 없음) |
| `packages/ui`     | `@team2/ui` — 공용 컴포넌트. `X.tsx`(웹) / `X.native.tsx`(앱)         |
| `apps/ut`         | 11/28 UT용 정적 페이지. 워크스페이스 패키지 아님, UT 후 삭제          |

### Web (`apps/web`)

- Next.js 16 (App Router, Turbopack, `cacheComponents` 활성) · React 19 · TypeScript (strict)
- 스타일: Tailwind CSS v4 (디자인 토큰은 `src/app/globals.css`의 `@theme`에 정의)
- 서버 상태: TanStack Query v5 (`src/lib/queryClient.ts`, `src/app/providers.tsx`)
- 클라이언트 상태: **전역 상태 라이브러리 없음.** `useState`/URL 상태로 해결한다.
  여러 화면이 오래 공유해야 하는 상태가 생기면 그때 Zustand 도입을 제안한다 (임의 도입 금지).
- 린트·포맷: **Biome** (`biome.json`) — ESLint/Prettier 사용 안 함. Tailwind 클래스 정렬도 Biome 규칙(`useTailwindSortedClasses`)이 처리.
- 테스트: Vitest + Testing Library
- 패키지 매니저: **pnpm** (`packageManager` 필드로 고정). npm/yarn 사용 금지. · Node 22 (`.nvmrc`)

### Mobile (`apps/mobile`)

- Expo SDK 58 · React Native 0.88 · Expo Router (라우트는 `apps/mobile/src/app/`)
- 스타일: 지금은 `StyleSheet` + `@team2/shared`의 `tokens`. (NativeWind는 Tailwind v4 지원판이 정식 출시되면 검토)
- 상태: 앱 설정(시급·관리 앱·미션 기록)은 `features/settings/SettingsProvider`(React Context). 전역 상태 라이브러리는 쓰지 않는다.
- 모션: Reanimated. 공통 곡선·길이는 `src/components/motion.ts`, 미션 화면은 `MISSION_EASE`. 미션 화면은 `useReducedMotion()`을 따른다.
- 미션: 화면은 `src/app/mission/<type>.tsx`, 공통 틀·기록은 `features/mission/MissionShell`. 새 미션 추가 순서는 README "apps/mobile > 미션".
- 앱 폴더 구조·화면 흐름은 README "apps/mobile"에 있다.
- **Expo는 SDK마다 API가 바뀐다.** 코드 작성 전 `https://docs.expo.dev/versions/v58.0.0/` 또는
  `https://docs.expo.dev/llms.txt`를 확인한다.
- 네이티브 의존성은 `pnpm add` 대신 `apps/mobile`에서 `pnpm exec expo install <pkg>` (SDK 호환 버전 자동 선택).
- `ios/`, `android/`는 생성물(CNG)이라 커밋·직접 수정 금지. 네이티브 설정은 `app.json`(정적)과 `app.config.ts`(환경 변수·플러그인·App Group)로.
- 여러 패키지가 함께 쓰는 버전(react, react-native, typescript, @types/react 등)은 `pnpm-workspace.yaml`의
  `catalog:`에서만 고친다. SDK를 올릴 때 `expo install --check`가 알려주는 버전을 catalog에 반영한다.
- 빌드 설정은 `apps/mobile/eas.json` (development = dev client 빌드, preview = 내부 배포, production = 스토어).

### 공유 패키지 규칙

- `@team2/shared`에는 React/DOM/RN에 의존하는 코드를 두지 않는다.
- `@team2/ui` 컴포넌트는 `Name/types.ts`(공통 props) + `Name.tsx`(웹, Tailwind) + `Name.native.tsx`(앱) 구조.
  Next는 `Name.tsx`를, Metro는 `Name.native.tsx`를 고른다. 플랫폼 전용 prop(웹 `className` 등)은 구현 파일에서 확장한다.
- 디자인 토큰 원본은 `packages/shared/src/tokens.ts`. 웹 `globals.css`의 `@theme`도 같은 값으로 맞춘다 (테스트가 검사).
  토큰 이름·값은 Figma "Design System" 페이지와 같다. 색은 semantic(`fg-*`/`bg-*`/`border-*`)을 먼저 쓰고,
  글자는 `Text`의 `variant`(웹 `text-title5_b_16` 등)로만 정한다 (크기·행간·자간 직접 지정 금지).
  웹은 Tailwind 기본 색·글자 크기를 끄고 간격 단위를 1px로 둬서 `p-16` = 16px처럼 Figma 숫자를 그대로 쓴다.
- 한 앱에서만 쓰는 코드는 해당 앱에 두고, 두 앱이 함께 쓰게 되면 패키지로 올린다.

## Commands

| 목적           | 명령                                                                                   |
| -------------- | -------------------------------------------------------------------------------------- |
| 웹 개발 서버   | `pnpm dev`                                                                             |
| 앱 개발 서버   | `pnpm dev:mobile` (Expo Go 또는 시뮬레이터)                                            |
| 타입 체크      | `pnpm typecheck`                                                                       |
| 린트+포맷 검사 | `pnpm lint` (자동 수정: `pnpm lint:fix`)                                               |
| 포맷만         | `pnpm format`                                                                          |
| 테스트         | `pnpm test` (단일 파일: `pnpm --filter web exec vitest run <파일>`)                    |
| 전체 검증      | `pnpm check` — 작업 완료 전 반드시 통과 (CI와 동일)                                    |
| 패키지 추가    | `pnpm --filter <web\|@team2/ui\|...> add <pkg>` (앱 네이티브 모듈은 위 `expo install`) |

## Directory structure (`apps/web`)

```
src/
  app/            # 라우트 전용 (page/layout/loading/error). 조합만, 로직은 feature로
  components/ui/  # 도메인 무관 공용 UI (Button, Input ...)
  features/<domain>/
    components/   # 해당 도메인 전용 컴포넌트
    api/          # fetch 함수, queryOptions, server actions
    hooks/
    types.ts
  lib/            # 공용 유틸, 상수, 클라이언트 설정
  test/           # 테스트 setup
```

- import는 `@/` 별칭 사용. 상위 상대경로(`../../`) 금지 (Biome가 에러 처리). 패키지는 `@team2/shared`, `@team2/ui`로 import.
- feature 간 직접 import는 지양하고, 공용이 되면 `components/ui` 또는 `lib`으로 승격 (앱과도 공유하면 `packages/`로).
- `apps/mobile`도 `src/app`(라우트), `src/components`, `src/features/<domain>` 같은 구조를 따른다.

## Code conventions

- (웹) 기본은 **Server Component**. 상태·이벤트·브라우저 API가 필요할 때만 `"use client"`, 범위는 잎(leaf) 컴포넌트로 좁힌다.
- 컴포넌트: `PascalCase.tsx`, named export. Next 라우트 파일(`page.tsx`, `layout.tsx` 등)만 default export.
- 훅: `useXxx.ts` · 유틸: `camelCase.ts` · 테스트: 대상 옆 `*.test.ts(x)`.
- `any` 금지 → `unknown` + 타입 가드. props 타입은 `type XxxProps = {...}`.
- TanStack Query: 쿼리 키·fetch는 `features/<domain>/api/`에 `queryOptions()`로 정의해 재사용한다.
  컴포넌트에서 `useQuery({ queryKey: [...], queryFn })`를 직접 인라인으로 만들지 않는다.
- (웹) 스타일: Tailwind 유틸리티 클래스만 사용 (CSS Modules/styled 금지). 색·반경 등은 `globals.css`의 `@theme` 토큰을 쓰고
  임의값(`bg-[#123456]`)은 토큰이 없을 때만. 조건부/외부 className 병합은 `cn()` (`@/lib/cn`, clsx + tailwind-merge).
- 환경변수: 클라이언트 노출은 `NEXT_PUBLIC_` 접두사 필수. `.env*` 파일은 커밋/열람 금지.
- 주석은 "왜"만 적고 "무엇"은 코드로 표현.

## Git workflow (3인 협업)

- `main` 하나 + 기능 브랜치. `main`은 **PR로만 병합**, **squash merge**.
- 브랜치 이름: `feat/설명`, `fix/설명`, `chore/설명`, `docs/설명`, `refactor/설명` (예: `feat/mission-walk`).
  이슈 도구가 정해지면 이슈 번호를 붙인다.
- 커밋 메시지: `feat:` `fix:` `chore:` `docs:` `refactor:` 접두어 (예: `feat: 10걸음 걷기 미션 추가`).
  형식은 `.gitmessage` 템플릿 참고 (`<접두어>: <제목>` + 선택 본문 "왜" + 선택 꼬리말 `closes #N`).
  `pnpm install` 시 `git commit`에 템플릿이 자동 적용된다.
- PR: `.github/pull_request_template.md`(무엇을 / 왜 / 확인 방법 / 스크린샷) 작성. **승인 1명 이상**이면 병합.
- 리뷰: 요청받으면 **24시간 안에** 본다.
- pre-commit 훅이 staged 파일에 Biome를 실행한다. `--no-verify` 사용 금지.

## Rules for AI agents

1. 코드 작성 전 관련 Next 문서(`apps/web/node_modules/next/dist/docs/`)·Expo 문서(SDK 58)와 기존 코드를 먼저 확인.
2. 요청 범위 밖의 리팩터링·파일 이동·의존성 추가 금지. 필요하면 먼저 제안.
3. 의존성 추가는 `pnpm add`로만, 이유를 PR/응답에 명시.
4. 완료 선언 전 `pnpm check` 실행 후 결과를 그대로 보고 (실패를 숨기지 말 것).
5. `main`에 직접 커밋/푸시 금지. 커밋·푸시·PR 생성은 사용자가 요청할 때만.
6. 공용 스킬은 `.agents/skills/`에 있음 (Claude는 `.claude/skills` 심볼릭 링크로 동일하게 사용).
