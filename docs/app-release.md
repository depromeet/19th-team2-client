# 앱 배포 가이드 — 개발자 계정·스토어 정책 주의사항

pauz(`apps/mobile`)를 App Store·Google Play에 올릴 때 미리 알아야 할 계정·심사 정책을 정리한다.
2026-12-13 기준으로 조사했다. **스토어 정책은 자주 바뀌므로 제출 직전에 아래 "공식 문서" 링크에서 다시 확인한다.**
공식 문서로 확인하지 못하고 개발자 커뮤니티 글에만 근거한 내용은 _(비공식)_ 으로 표시했다.

## 한눈에 보기 — 일정에 영향을 주는 것

| 항목                                         | 걸리는 시간                       | 언제 시작할지                                 |
| -------------------------------------------- | --------------------------------- | --------------------------------------------- |
| Apple 단체(조직) 계정용 D-U-N-S 번호 발급    | 최대 5영업일 + Apple 반영 2영업일 | 단체 계정으로 갈 거면 가장 먼저               |
| Apple Developer Program 가입 승인            | 보통 1~2일, 길면 몇 주 _(비공식)_ | 계정 주체를 정하자마자                        |
| **Family Controls (Distribution) 권한 승인** | **며칠 ~ 몇 달** _(비공식)_       | **계정이 생기면 바로.** 출시 일정의 최대 변수 |
| Google Play 개인 계정 비공개 테스트          | 테스터 12명 × 연속 14일 + 심사    | 첫 Android 빌드가 나오면 바로                 |

## 1. 개발자 계정

### 누구 이름으로 만들지 먼저 정한다

| 구분                 | 개인 계정                                 | 단체(조직) 계정                                 |
| -------------------- | ----------------------------------------- | ----------------------------------------------- |
| 스토어 판매자 표시   | **가입한 사람의 실명**                    | 법인 이름                                       |
| 필요 서류            | 본인 인증                                 | 법인 + D-U-N-S 번호 (상호·DBA·지점 이름은 불가) |
| Apple 비용           | 연 99 USD (지역 통화로 표시될 수 있음)    | 연 99 USD                                       |
| Google 비용          | 1회 25 USD                                | 1회 25 USD                                      |
| Google 비공개 테스트 | **필요** (2023-11-13 이후 만든 개인 계정) | 면제                                            |

- 디프만 팀은 법인이 아니므로 **현실적으로는 팀원 한 명의 개인 계정**이 된다. 스토어에 그 사람 이름이 판매자로 나간다는 점을 계정 주인이 동의해야 한다.
- 계정 주인(Account Holder)은 결제·약관 동의·권한 요청을 혼자 할 수 있다. 활동 기간 뒤에도 계정을 유지할 사람으로 정한다.
- **Apple 연회비가 끊기면 앱이 스토어에서 내려간다.** 갱신 담당자와 결제 수단을 정해 둔다.
- 나중에 법인으로 옮기려면 앱 이전(App Transfer)을 해야 한다. 이전 조건이 까다로우니 처음부터 주체를 신중히 고른다.

### 팀원 접근은 역할 초대로

- 계정 비밀번호·2단계 인증을 공유하지 않는다. App Store Connect·Play Console에서 팀원을 **역할(Admin / Developer / App Manager 등)로 초대**한다.
- 서명 키·인증서·API 키는 EAS(`eas credentials`)에 맡기고, 개인 PC나 레포에 두지 않는다. `.env*`는 커밋 금지 (AGENTS.md).
- `APPLE_TEAM_ID`, `KAKAO_NATIVE_APP_KEY`는 `app.config.ts`가 환경 변수로 읽는다. 배포 빌드는 EAS 환경 변수(Secret)로 넣는다.
- GA(Firebase) 설정 파일은 EAS 파일 환경 변수 `GOOGLE_SERVICES_PLIST`, `GOOGLE_SERVICES_JSON`으로 넣는다. 둘 중 하나라도 없으면 GA 없이 빌드된다.

### 식별자는 한 번 정하면 못 바꾼다

- iOS `bundleIdentifier`·Android `package`는 `cloud.pauz.mobile`이다 (`app.json`). **스토어에 한 번 올리면 바꿀 수 없으니** 첫 제출 전에 다시 확인한다.
- App Group은 `group.cloud.pauz.mobile`이다 (`app.config.ts`). 위젯·스크린타임 확장이 같은 값을 써야 한다.
- 버전은 `app.json`의 `version`, 빌드 번호는 EAS가 올린다 (`eas.json`: `appVersionSource: remote`, production `autoIncrement`).

## 2. App Store (iOS)

### pauz에 특히 해당하는 것

**스크린타임 API — Family Controls 권한 (출시 최대 변수)**

- 앱 사용 시간 측정·제한(`react-native-device-activity`)은 Apple의 **Family Controls (Distribution)** 권한이 있어야 App Store 빌드에 들어간다. 개발용 권한만으로는 TestFlight·스토어 빌드 Archive가 실패한다.
- 신청: https://developer.apple.com/contact/request/family-controls-distribution
- 앱 본체뿐 아니라 **확장(DeviceActivityMonitor, Shield 등)의 Bundle ID도 승인돼야** 한다. 본체만 승인되고 확장이 몇 주씩 "Submitted"에 머무는 사례가 많다 _(비공식)_.
- 대기 기간이 며칠에서 몇 달까지 제각각이다 _(비공식)_. **계정이 생기면 가장 먼저 신청**하고, 승인 전에는 스크린타임 없이도 앱이 동작하는지(지금의 mock 흐름) 확인해 둔다.

**로그인 — 가이드라인 4.8**

- 카카오 같은 외부 로그인을 넣으면 Apple이 요구하는 조건(이름·이메일만 수집, 이메일 숨기기 가능, 광고 추적 안 함)을 만족하는 로그인을 함께 제공해야 한다. **Sign in with Apple**이 그 조건을 만족하므로 지금처럼 카카오 + Apple을 같이 두면 된다 (`app.config.ts`의 `usesAppleSignIn: true`).
- 카카오 로그인만 있는 앱이 4.8로 반려된 사례가 있다 (카카오 데브톡).
- **한국 개발자 추가 요건**: 2026-01-01부터 Sign in with Apple용 Services ID를 등록·수정할 때 **서버 간 알림(server-to-server notification) 엔드포인트**를 반드시 입력해야 한다. 서버 연동 시 이 엔드포인트를 백엔드에 만든다.

**회원 탈퇴 — 가이드라인 5.1.1(v)**

- 계정을 만들 수 있는 앱은 **앱 안에서 탈퇴**할 수 있어야 한다. `my/account.tsx`에 "회원 탈퇴"가 있다. 서버 연동 시 실제로 계정·데이터가 지워져야 하고, Apple 로그인 사용자는 Apple 토큰 해지(revoke)까지 해야 한다.
- 참고: `my/account.tsx` 주석은 4.6.4라고 적혀 있지만 해당 조항은 5.1.1(v)다.

**권한 문구**

- 알림·스크린타임 권한은 **왜 필요한지 구체적으로** 적는다. 모호한 문구는 5.1.1로 반려된다.
- 권한 거부 시에도 앱이 동작해야 한다.

**위젯·라이브 액티비티**

- 2026년 개정에서 라이브 액티비티 용도(4.5.3 관련) 기준이 강화됐다는 보도가 있다 _(비공식)_. 광고·마케팅용이 아니라 진행 중인 미션·사용 시간처럼 **실시간 상태**에만 쓴다.

### 모든 앱에 해당하는 심사 기본

- **2.1 완성도**: 심사용 계정이나 로그인 없이 확인하는 방법을 "App Review 정보"에 적는다. 소셜 로그인만 있으면 리뷰어가 쓸 수 있는 테스트 계정(또는 데모 모드)을 준비한다. 깨진 링크·플레이스홀더·"준비 중" 화면이 있으면 반려된다.
- **2.3.1 / 2.5.19 (2026-10 신설)**: 숨겨진 기능, 꺼져 있는 기능, 문서화하지 않은 기능을 두지 않는다. 새 기능은 심사 메모(Notes for Review)에 구체적으로 적는다. **mock 데이터·개발용 메뉴는 배포 빌드에서 빼거나 심사 메모에 설명한다.**
- **2.3.14 (2026-10, 보도 기준)**: 스토어 스크린샷·검색 노출 이미지에 할인 가격을 넣지 않는다 _(비공식)_.
- **4.3 스팸 (2026-06 개정)**: 이미 흔한 앱과 구별되지 않으면 반려된다. 심사 메모와 스토어 설명에 pauz만의 점(시급 환산, 미션으로 멈추기)을 분명히 적는다.
- **개인정보**: 개인정보처리방침 URL이 필수다. App Store Connect의 "앱 개인정보 보호"(수집 데이터 항목)를 실제 수집 내용과 일치하게 작성한다. 스크린타임 데이터는 기기 밖으로 보내지 않는 것이 Apple 원칙이다.
- **개인정보 매니페스트**: 사용 이유를 밝혀야 하는 API(UserDefaults·파일 시간 등)를 쓰면 `PrivacyInfo.xcprivacy`가 필요하다. Expo는 `app.json`의 `ios.privacyManifests`로 넣는다. 의존성 SDK의 매니페스트도 함께 묶이는지 확인한다.
- **연령 등급**: 2025년에 바뀐 연령 등급 질문지(4+/9+/13+/16+/18+)에 답해야 제출할 수 있다. 2026-11-16부터 새 콘텐츠 항목이 추가됐으니 제출 시 다시 확인한다.
- **스크린샷**: 실제 앱 화면이어야 한다. 시안(Figma) 이미지를 그대로 쓰지 않는다.

## 3. Google Play (Android)

- **개인 계정은 비공개 테스트가 필수**다. 테스터 **12명 이상이 연속 14일** 동안 참여해야 프로덕션 출시를 신청할 수 있다. 중간에 나갔다 들어오면 그 사람의 14일은 다시 센다. 앱마다 따로 필요하다 (같은 테스터를 써도 된다). 디프만 팀원·지인으로 12명을 미리 모은다.
- **타깃 API 레벨**: 2026-08-31부터 새 앱·업데이트는 **Android 16 (API 36)** 이상을 타깃해야 한다 (연장 신청 시 2026-11-01까지). Expo SDK 58 기본값이 이를 만족하는지 `expo-doctor`·빌드 결과로 확인한다. API 36 타깃은 edge-to-edge가 강제된다.
- **스크린타임 기능은 Android에서 따로 만든다.** iOS 스크린타임 API는 Android에 없다. Android에서 앱 사용 시간 측정·차단을 하려면 보통 `PACKAGE_USAGE_STATS`(사용 정보 접근), 설치 앱 목록 조회(`QUERY_ALL_PACKAGES`), 접근성 서비스 중 일부를 쓰게 되는데, 모두 Play Console **권한 선언**과 심사 대상이다.
  - 접근성 서비스(AccessibilityService)를 장애인 보조 목적이 아닌 용도(앱 차단 등)로 쓰면 Play Console 선언 + **앱 안의 눈에 띄는 고지(prominent disclosure)와 동의 화면**이 필요하다. 미신고·기만적 사용은 앱 정지·계정 해지 사유다.
  - 예전 내부·비공개 테스트 트랙에 남은 빌드의 선언 때문에 계속 반려된 사례가 있다 _(비공식)_. 트랙을 정리한다.
- **로그인**: Android에서는 Apple 로그인 버튼을 숨긴다 (지금 로그인 화면은 플랫폼 구분 없이 보인다).
- 데이터 보안(Data safety) 양식, 개인정보처리방침 URL, 콘텐츠 등급 설문, 타깃 연령 설정이 필수다.
- 계정 본인 인증·연락처 인증을 해야 앱을 게시할 수 있고, 오래 쓰지 않은 계정은 해지될 수 있다.

## 4. 제출 전 체크리스트

**계정·준비**

- [ ] 계정 주체(개인/법인)와 계정 주인, 연회비 갱신 담당자 확정
- [ ] 최종 Bundle ID·패키지 이름·App Group 확정 후 `app.json`·`app.config.ts` 반영
- [ ] Family Controls (Distribution) 신청 — 앱 본체 + 모든 확장 Bundle ID
- [ ] Google Play 비공개 테스트 테스터 12명 확보, 14일 테스트 시작
- [ ] 개인정보처리방침·이용약관 웹 페이지 공개 (웹 `apps/web`에 둘 수 있음)

**빌드**

- [ ] `pnpm check` 통과, CI `mobile` 잡(`expo-doctor` + export) 통과
- [ ] `eas build --profile production`에 EAS 환경 변수(`APPLE_TEAM_ID`, `KAKAO_NATIVE_APP_KEY`, `GOOGLE_SERVICES_PLIST`, `GOOGLE_SERVICES_JSON`) 설정
- [ ] mock 데이터·개발용 기능이 배포 빌드에 노출되지 않음
- [ ] Android에서 Apple 로그인 버튼 숨김

**스토어 정보**

- [ ] 실제 앱 스크린샷 (iPhone 6.9"·6.5" 등, Android 폰)
- [ ] App Store "앱 개인정보 보호" / Play "데이터 보안" 작성
- [ ] 연령 등급 질문지 응답
- [ ] 심사 메모: 테스트 계정 또는 확인 방법, 스크린타임 권한 사용 이유, 미션 흐름 설명

## 공식 문서

- App Store 심사 지침: https://developer.apple.com/app-store/review/guidelines/
- Apple 개발자 프로그램 가입 (한국어): https://developer.apple.com/kr/programs/enroll/
- D-U-N-S 번호: https://developer.apple.com/kr/help/account/membership/D-U-N-S/
- Family Controls 권한 신청: https://developer.apple.com/contact/request/family-controls-distribution
- Sign in with Apple 한국 개발자 요건: https://developer.apple.com/news/?id=j9zukcr6
- 연령 등급 변경: https://developer.apple.com/news/?id=ks775ehf
- Google Play 개인 계정 테스트 요건: https://support.google.com/googleplay/android-developer/answer/14151465
- Google Play 타깃 API 레벨: https://developer.android.com/google/play/requirements/target-sdk
- Google Play 접근성 API 정책: https://support.google.com/googleplay/android-developer/answer/10964491
- Expo 앱 스토어 제출 (EAS Submit): https://docs.expo.dev/submit/introduction/
