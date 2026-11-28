# 진행 상황 — 사장님 AI 비서 (BuildHybridAI 2026)

마감: 2026-12-01 07:00 KST. 제출: Devpost (BuildHybridAI 2026).

## 2026-11-21 — Day 1: 기술 확인 + 스캐폴딩 + 핵심 기능 구현
- 기술 사실 확인 완료 (docs/TECH-NOTES.md):
  - Firebase AI Logic 하이브리드 공식 문서 열람 + firebase 13.4.0 / @firebase/ai 3.1.0 타입 정의에서 API 시그니처 직접 확인.
  - `getAI` + `GoogleAIBackend`, `getGenerativeModel({mode, inCloudParams})`, `InferenceMode` 4종, `initializeDeviceModel`, `response.inferenceSource` 확인.
  - 하이브리드 기본 클라우드 모델: `gemini-3.5-flash-lite` (SDK 소스 확인).
  - App Check 강제 (2026-11-02부터 의무), 로컬 디버그 토큰 절차 확인.
  - Prompt API: `LanguageModel` 전역자 (window.ai는 구식), 웹 안정화 Chrome 148부터.
  - 미확인: 한국어 기기 내 추론 품질, 실제 프로젝트での App Check·모델 호출 (Firebase 프로젝트 미생성), 녹화 머신 Chrome 상태.
- 앱 구현 완료:
  - Vite + 바닐라 JS, firebase 13.4.0 설치.
  - 4개 기능 전부 구현 (문의 요약 / 답장 초안 / 홍보 문구 / 단골 메모 정리) + 경로 배지(기기 내 AI·클라우드 AI·데모 모드) + "클라우드로 다시 시도" + 예시 데이터(가상 가게 온담카페) + 상태 표시줄 + 단골 메모 localStorage 저장.
  - Firebase 미설정 시 데모 모드로 동작 (로컬 규칙 기반, 배지 명시).
  - 검증 완료 (2026-11-21 13:15 KST):
  - `npm run build` 통과 (Vite 8.3.8, dist/index.html 8.1KB + 번들 86KB, 경고 없음 — package.json에 `"type": "module"` 추가 후 경고 제거).
  - Node 스모크 테스트 통과 (`/tmp/smoke-test.mjs`): Firebase 미설정 시 `generate()`가 `source: 'demo'`로 데모 폴백 반환, 데모 요약/답장/홍보/메모 전부 정상 출력, `extractJson` 정상/오류 케이스 통과, 프롬프트 4종 전부 한국어 출력 지시 포함.
  - `vite preview` 서빙 확인: index.html 200, 번들 200, 타이틀·"사장님 AI 비서" 표기·번들 내 하이브리드 모드 문자열 확인.
  - 수정 이력: `import.meta.env` Node 가드 추가 (Vite 빌드와 무관, 테스트용), demoReply 문장 자르기 개선.
  - 미검증 (브라우저 필요): 실제 Chrome에서 UI 렌더링·버튼 동작, 기기 내 AI 실기 호출, Firebase 연결 후 클라우드 호출. → 부모 브라우저 단계에서 확인 필요.
- 문서 작성 완료:
  - README.md (영어), LICENSE (MIT), .env.example, firebase.json, .firebaserc(플레이스홀더).
  - docs/FIREBASE-SETUP.md — 부모 브라우저용 콘솔 단계 (프로젝트 생성 → AI Logic 활성화 → 설정값 → App Check → Hosting 배포).
  - docs/VIDEO-SCRIPT.md — 3분 데모 영상 대본·스토리보드·녹화 체크리스트 (약 2분 30초 구성).
  - docs/DEVPOST-DRAFT.md — Devpost 제출 설명글 영어 초안 + 제출 체크리스트.
- 부모에게 필요한 것 (브라우저):
  1. Firebase 프로젝트 생성 + AI Logic 활성화 → `.env`용 설정값 6개 + reCAPTCHA 사이트 키.
  2. GitHub 저장소 생성 — `gh` 미로그인 상태 확인됨 (`gh auth status`: not logged in). 부모가 GitHub 로그인 후 저장소 생성·푸시 필요 (또는 사용자 본인이 브라우저에서 생성).
  3. Firebase 설정 후 로컬 실기 검증 (기기 내 AI 한국어 품질 확인) + Hosting 배포.

## 2026-11-21 — Day 1 저녁: Firebase 설정 수령 + 실기 검증 (docs/VERIFICATION-2026-11-21.md)
- 설정값 수령: 프로젝트 `sajangnim-ai-assistant`(번호 1048448468624), AI Logic(Gemini Developer API) 활성화,
  웹 앱 `sajangnim-web` 등록, 설정값 6개 + reCAPTCHA v3 사이트 키를 `.env`에 연결. Spark 무료 플랜 유지.
- **결정적 발견 — App Check 강제가 ON**: 토큰 없이 클라우드 호출하면 401
  "Firebase App Check token is invalid" (Node 프로브 실측, 142,942ms).
  고정 디버그 토큰을 첨부해도 미등록 상태라 토큰 교환 403 → 같은 401 (2,403ms).
  **지금은 토큰이 하나도 등록돼 있지 않아 클라우드 AI가 동작하지 않고 전부 데모 폴백으로만 뜬다.**
- **클래식 reCAPTCHA v3 콘솔 등록 중단 확인**: 콘솔 문구 "reCAPTCHA 클래식은 지원 중단되었습니다.
  대신 Google Cloud Fraud Defense를 사용하세요." Firebase 공식 문서도 Web 제공자를
  reCAPTCHA Enterprise만으로 표기. 이미 발급받은 v3 키는 App Check 검증에 쓸 수 없음.
- 대응 (코드 수정 완료, 빌드 통과): `ReCaptchaEnterpriseProvider` 지원 추가
  (`VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`가 있으면 우선 사용). Enterprise 무료 티어 월 10,000건,
  Spark에서도 가능, 결제 수단 등록 불필요 — 키 발급·콘솔 등록은 부모 브라우저 단계로 남음.
- 고정 디버그 토큰 1개 생성해 `.appcheck-debug-token`에 저장 (gitignored, 문서에 값 미기재).
  콘솔 > App Check > Manage debug tokens에 등록하면 로컬 클라우드 호출이 동작해야 함 — 등록 후 재검증 필요.
- UI 실기 (헤드리스 Chrome 157): 상태 표시줄 "Firebase 연결됨 (AI Logic)" 확인, 4개 기능 렌더링 정상,
  기능 3은 데모 폴백 + 오류 표시 정상. `LanguageModel` 존재하나 availability `'unavailable'`
  (헤드리스라 On-device AI 설정·모델 다운로드 불가) — **실제 데스크톱 Chrome에서 재확인 필요.**
- 버그 수정: "기기 내 AI 준비하기" 버튼이 실패해도 무조건 "준비 완료"를 표시했음
  (`initializeDeviceModel`은 PREFER_ON_DEVICE에서 모델이 없어도 resolve됨 — SDK 소스 확인).
  실제 가용 상태(`getDeviceStatus()`)를 확인해 표시하도록 수정, 브라우저에서 문구 정확성 재확인 완료.
- 미확인으로 남음: 한국어 실제 출력 품질 (클라우드 호출이 막혀 한 번도 못 봄), Firebase 콘솔 모니터링 기록,
  기기 내 AI 실기 (데스크톱 Chrome 필요).
- 일정 (계획):
  - 11/22: Firebase 설정값 수령 → `.env` 연결 → 로컬 실기 검증
  - 11/23–25: 핵심 기능 다듬기 (한국어 품질 대응)
  - 11/26–27: GitHub 공개 + Hosting 배포
  - 11/28: 데모 영상 녹화 준비
  - 11/29–30: Devpost 제출

## 2026-11-21 — Day 1 저녁 (재검증): 디버그 토큰 'local-debug' 등록 후 (docs/VERIFICATION-2026-11-21.md "재검증" 절)
- **콘솔 등록 유효 확인 — 클라우드 AI 호출 성공**: 고정 디버그 토큰이 콘솔에 `'local-debug'`로
  등록된 뒤 Node 프로브에서 기능 3 홍보 문구(ONLY_IN_CLOUD) **SUCCESS 9,912ms,
  `inferenceSource=in_cloud`** + 기능 1 문의 요약(하이브리드 → 클라우드 폴백)
  **SUCCESS 7,904ms, `in_cloud`**. 401 "Firebase App Check token is invalid" 해소됨.
- **한국어 품질 양호 (처음 실측)**: 기능 3은 입력 사실만 사용한 자연스러운 홍보 문구 3개
  (허위 가격·할인·수상 없음, 이모지 없음). 기능 1은 JSON 스키마 정확 + 3줄 요약 정확 +
  `urgent: true` 판단 합리적. 단, 각 1회 표본이라 반복 확인 필요.
- **⚠️ 브라우저 앱은 여전히 데모 폴백 — 코드 변경 필요**: 앱이
  `self.FIREBASE_APPCHECK_DEBUG_TOKEN = true`로 설정해 SDK가 IndexedDB에 랜덤 토큰을
  만들어 쓰기 때문에 (SDK 소스 대조 완료), 등록된 고정 토큰이 브라우저 앱에 사용되지 않음.
  헤드리스 Chrome 157 실측에서 콘솔 토큰 vs 등록 토큰 **MISMATCH 2회 실행 모두 확인**.
  수정안: `.env`에 `VITE_APPCHECK_DEBUG_TOKEN`을 추가하고 `src/ai.js`에서 고정 토큰이 있으면
  문자열로 설정, 없으면 기존 `true` 동작으로 폴백 (정확한 변경안은 검증 문서 R7 참조).
  ⚠️ 이번 검증에서는 토큰 값을 어떤 파일에도 적지 않았음 — 값 입력은 부모 단계에서.
- **이 VM의 헤드리스 Chrome은 Google 도달 불가 (환경 한계, 변경 없음)**:
  프록시 인증 문제로 `Failed to fetch` (`ERR_TUNNEL_CONNECTION_FAILED` /
  `ERR_NO_SUPPORTED_PROXIES`). 브라우저 경로의 401 직접 관측은 데스크톱 Chrome에서만 가능.
- 기기 내 AI는 여전히 이 VM에서 테스트 불가 (`unavailable`) — 데스크톱 Chrome 필요.
- 정리 완료: 프로브·드라이버·Chrome 프로필 등 임시 파일 삭제, 프리뷰 서버 정지.
  `.appcheck-debug-token`은 gitignored 상태로 유지 (콘솔 등록 기록용).
- 미확인으로 남음: 브라우저 앱에서의 클라우드 호출 성공 (코드 변경 후 데스크톱 Chrome에서 확인),
  Firebase 콘솔 모니터링 기록 (성공 호출이 생겼으므로 이제 확인 가능), 기기 내 AI 실기.

- 2026-11-21 14:37 (부모): 재검증 R7 코드 수정 적용 — .env에 VITE_APPCHECK_DEBUG_TOKEN 추가(콘솔 등록된 local-debug 토큰), src/ai.js localhost 분기를 고정 토큰 우선으로 변경, npm run build 통과(7.92s). 브라우저 경로 최종 확인은 데스크톱 Chrome에서 필요.

## 2026-11-27 — 제출 준비 (마감 12/01 07:00 KST, ~33시간 남음)
- **.firebaserc 수정**: 플레이스홀더 → `sajangnim-ai-assistant`로 교체 완료.
- **문서 정정 (v3 → Enterprise)**: README.md + docs/DEVPOST-DRAFT.md의 "호스팅용 reCAPTCHA v3" 문구를 reCAPTCHA Enterprise로 수정. (클래식 v3는 콘솔 등록 중단됨 — 11/21 실기 확인.)
- **Git 로컬 저장소 준비 완료**: `git init` + 2개 커밋 (`db613dd` 초기 제출본, `1b126b0` 타임아웃 수정). 브랜치 `master`. `.env`·`.appcheck-debug-token`·`node_modules`·`dist`는 .gitignore로 제외 확인 (커밋에 비밀값 없음). **GitHub 원격 저장소 생성 + 푸시는 부모 몫** (gh 미로그인).
- **빌드 통과**: `npm run build` 1.07s, 경고 없음 (dist/index.html 8.12KB + 번들 88.81KB).
- **헤드리스 Chromium 실기 검증 (VM, Playwright Chromium 156)**:
  - 상태 표시줄: "Firebase 연결됨 (AI Logic)" ✓, Chrome 156 (데스크톱) ✓, `LanguageModel` 존재하나 availability `'unavailable'` (헤드리스라 모델 다운로드 불가 — VM 한계, 노트북에서 재확인 필요).
  - 기능 4개 전부 브라우저에서 동작 확인 (예시 채우기 → 실행 → 결과 출력 → 배지 표시): 요약/답장/홍보/메모 모두 ~1초에 완료, 데모 폴백 + 오류 문구 정상 표시, 단골 메모 표 3행 저장 확인 (localStorage).
  - 단, VM 브라우저는 Google 도달 불가라 전부 데모 폴백으로만 뜸. 클라우드 실호출은 11/21 Node 프로브로 이미 확인됨 (in_cloud SUCCESS, 한국어 품질 양호).
- **결정적 버그 발견 + 수정 (2026-11-27)**:
  - 증상: `[::1]:4173`으로 열면 기능 버튼이 "생각 중…"에 영원히 멈추고 오류도 안 뜸 (60~90초 대기해도 미복귀).
  - 원인: `window.location.hostname`이 `[::1]`일 때 localhost 분기가 안 타서 디버그 토큰이 아닌 reCAPTCHA v3 제공자 경로로 가고, 네트워크 차단된 브라우저에서 해당 경로가 영원히 안 끝남. (127.0.0.1로 열면 1.1초에 데모 폴백으로 정상 완료됨 — 대조 실측.)
  - 수정 (`src/ai.js`, 커밋 `1b126b0`): ① localhost 판정에 `'::1'`·`'[::1]'` 추가 ② `generate()`의 각 AI 호출에 30초 타임아웃 추가 (시간 초과 시 다음 시도/데모 폴백으로 진행). 재검증: `[::1]`에서 기능 1이 1,086ms에 데모 폴백으로 정상 완료됨.
  - **노트북(Google 도달 가능)에서는 이 멈춤이 재현되지 않을 가능성이 높지만**, 타임아웃 수정으로 녹화 중 네트워크가 흔들려도 버튼이 영원히 멈추지 않음. 녹화는 `localhost`/`127.0.0.1`로 할 것.
- **Enterprise 키 (부모 몫 — 호스팅 클라우드 호출의 마지막 블로커)**: `.env`의 `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`는 아직 미발급(주석 처리 상태). 절차는 docs/FIREBASE-SETUP.md 5절에 있음 (Google Cloud 콘솔 Fraud Defense에서 Web 키 생성 → Firebase 콘솔 App Check에 Enterprise 제공자로 등록 → `.env`에 입력 → rebuild → 재배포). 키 없으면 호스팅 사이트는 데모 폴백만 뜸. **녹화는 Enterprise 키 없이도 로컬호스트에서 가능** (디버그 토큰으로 클라우드 호출 동작).
- **Firebase CLI 미로그인 확인** (configstore 없음, firebase-tools 15.37.0): Hosting 배포는 부모 몫 (`npx firebase-tools login` 후 `deploy --only hosting`).
- **남은 부모 단계** (마감 12/01 07:00 KST):
  1. Enterprise 키 발급·등록·`.env` 입력 (선택: 녹화를 로컬호스트로 하면 배포 후로 미룰 수 있음).
  2. GitHub 로그인 + 공개 저장소 생성 + 푸시 (`gh repo create kdjkdj1234567890-bit/shopkeeper-ai-assistant --public --source=. --remote=origin --push`).
  3. Firebase 로그인 + Hosting 배포 (`npx firebase-tools deploy --only hosting`).
  4. 노트북 Chrome에서 Gemini Nano 확인 (Chrome 148+ → `LanguageModel.availability()` → "기기 내 AI 준비하기" 클릭 → 기능 1 배지가 "기기 내 AI"로 뜨는지 확인).
  5. 데모 영상 녹화 (docs/VIDEO-SCRIPT.md, 2분 30초 구성, 영어 TTS 내레이션+자막) + YouTube 공개 업로드.
  6. Devpost 제출 (docs/DEVPOST-DRAFT.md 설명글 + GitHub URL + 호스팅 URL + 영상 URL, 플랫폼 Web (Chrome)).
- **데모 영상은 VM에서 만들 수 없음**: VM 브라우저는 데모 폴백만 뜨고, VIDEO-SCRIPT.md는 데모 모드 배지 테이크를 폐기하도록 명시. 반드시 노트북에서 실제 Firebase 연결 상태로 녹화할 것.

## 2026-11-28 — 제출 요건 정밀 점검 + 영문 지원 추가 (마감 12/01 07:00 KST, ~45시간)

### 요강 대조에서 발견한 실제 미충족 항목 (치명)
- Official Rules 6. Language: **"The Application must, at a minimum, support English language use."**
  기존 앱은 UI·프롬프트·데모 출력이 전부 한국어였고 언어 전환이 없어 이 요건을 충족하지 못했다.
  (요강 원문: https://firebasehybridaihackathon.devpost.com/rules)

### 이번에 구현한 것 (영문 지원 포함)
- `src/i18n.js` 신규: 한/영 사전(약 90키), 브라우저 언어 감지, 선택 저장(localStorage), `t()` 보간,
  `data-i18n` / `data-i18n-html` / `data-i18n-ph` / `data-i18n-aria` 정적 적용.
  - 한국어 브라우저는 한국어, 그 외는 영어 기본. 헤더 토글로 즉시 전환되고 새로고침 후에도 유지.
- `index.html`: 모든 정적 문구에 `data-i18n` 부여, 헤더에 언어 토글 추가, `lang` 속성 동적 변경.
- `src/main.js`: 번역 기반 렌더링으로 전면 교체. 배지는 결과가 뜨면 `data-i18n` 훅을 제거해
  언어 전환이 실제 결과를 덮어쓰지 않게 처리. 예시 데이터·상태 표시줄·표 헤더·오류 문구 전부 번역.
- `src/prompts.js`: 프롬프트 빌더가 `lang`을 받아 **출력 언어**를 지정(한국어 사장님=한국어 초안,
  영어 UI=영어 초안). 지시문 자체는 기기 내 모델 호환성을 위해 영어 유지.
- `src/demo.js`: 데모 폴백도 한/영 지원(긴급 키워드 사전 포함). 데모 결과는 여전히 배지로 명시.
- `src/json.js` 신규: `extractJson`을 의존성 없는 모듈로 분리(Node에서 단위 테스트 가능).
- `src/ai.js`: 데모 폴백 텍스트에서 한국어 하드코딩 제거(UI가 언어별 문구 제공), 30초 타임아웃 유지.
- `src/style.css`: 헤더 토글 스타일.
- 테스트: `tests/i18n.test.js`(사전 키 패리티·플레이스홀더 일치·전환/저장), `tests/prompts.test.js`,
  `tests/json.test.js`, `tests/demo.test.js` — **22개 전부 통과** (`npm test`).
- 브라우저 실측: `tests/browser_smoke.py` (Playwright + vite preview) — 한국어 렌더 → 기능 실행 →
  영어 전환(h1/버튼/표 헤더/html lang) → 기능 2·4 실행 → 새로고침 후 영어 유지 → 한국어 복귀,
  페이지 오류 0건. **ALL BROWSER CHECKS PASSED** (2026-11-28 09:35 KST).
  스크린샷: `docs/screenshots/ui-en.png`, `docs/screenshots/ui-ko.png`.
- 문서: `README.md` 전면 개편(아키텍처 다이어그램·코드 맵·App Check·테스트·심사기준 매핑·
  제출기간 중 만든 것 명시), `docs/DEVPOST-SUBMISSION.md`(영문 최종 제출문 + 체크리스트,
  기존 DEVPOST-DRAFT.md 대체), `docs/VIDEO-SCRIPT.md` v2(영어 UI 장면 추가, YouTube 업로드 정보).
- CI: `.github/workflows/ci.yml` (npm ci → npm test → npm run build).

### 빌드/검증
- `npm run build`: 성공, 경고 없음 (dist/index.html 10.30KB, CSS 3.13KB, JS 102.31KB / gzip 32.52KB).

### 여전히 남은 사용자/부모 단계 (마감 12/01 07:00 KST)
1. 노트북 Chrome에서 실제 Firebase 연결 상태로 데모 영상 녹화 (docs/VIDEO-SCRIPT.md v2, 2분 30초)
   → YouTube 공개 업로드.
2. (선택·권장) Firebase Hosting 배포 — `npx firebase-tools login` 후
   `npx firebase-tools deploy --only hosting`. 호스팅에서 클라우드 호출까지 동작시키려면
   reCAPTCHA Enterprise 사이트 키를 `.env`에 넣고 rebuild 필요.
3. Devpost 폼 제출 (docs/DEVPOST-SUBMISSION.md 붙여넣기 + 링크 3개).
