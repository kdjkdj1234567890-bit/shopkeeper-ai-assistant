# 실기 검증 결과 — Firebase 연결 (2026-11-21)

검증일: 2026-11-21 (KST). 대상: `~/workspace/buildhybridai/` (Vite + 바닐라 JS, firebase 13.4.0).
방법: Node 프로브 2회 + 헤드리스 Chrome 157(Puppeteer) UI 테스트 3회 + SDK 소스 대조 + Firebase 공식 문서 대조.
수치는 실측만 적음. 확인 안 된 항목은 "미확인"으로 표기. **이 문서에는 API 키·디버그 토큰 값을 적지 않음**
(토큰 값은 `.appcheck-debug-token` 파일에만 있고, `.gitignore`에 포함됨).

## 핵심 결론 (한 줄 요약)

**Firebase 프로젝트·AI Logic·웹 앱 등록은 완료됐고 앱 배선도 맞다. 그러나 AI Logic의 App Check 강제가
실측으로 켜져 있어, 유효한 App Check 토큰이 없으면 클라우드 호출이 전부 401로 막힌다.
지금은 토큰이 하나도 등록돼 있지 않아 클라우드 AI가 동작하지 않고, 모든 기능이 데모 폴백으로만 뜬다.
풀려면 (1) 로컬은 아래 고정 디버그 토큰을 콘솔에 등록하거나, (2) 호스팅은 Enterprise 키를 만들어 등록해야 한다.**

> **정정·업데이트 (2026-11-21 14:35 KST 재검증 — 아래 "재검증" 절 참조)**:
> 고정 디버그 토큰이 콘솔에 `'local-debug'` 이름으로 등록된 뒤, **고정 토큰을 쓰는 Node 프로브에서는
> 클라우드 호출이 성공했다** (기능 3·기능 1 모두 `in_cloud`, 401 해결, 한국어 품질 양호).
> 그러나 **브라우저 앱은 여전히 데모 폴백**이다. 앱 코드가 `self.FIREBASE_APPCHECK_DEBUG_TOKEN = true`로
> 설정해 SDK가 IndexedDB에 랜덤 토큰을 만들어 쓰기 때문에, 등록된 고정 토큰이 브라우저 앱에는
> 사용되지 않음이 실측으로 확인됐다 (콘솔 토큰 vs 등록 토큰 MISMATCH 2회).
> 브라우저 앱이 클라우드를 쓰려면 앱 코드에서 고정 토큰을 문자열로 지정하는 변경이 필요하다
> (정확한 변경안은 아래 재검증 절의 "부모 단계" 참조).

## 항목별 결과

| # | 항목 | 결과 | 근거 |
|---|---|---|---|
| 1 | `.env` 배선 (설정값 6개 + reCAPTCHA 키 + DEBUG 플래그) | ✅ 통과 | `.env`에 8개 값 전부 있음. `npm run build` 통과(206ms), 번들에 프로젝트 ID 포함 확인. 상태 표시줄에 "Firebase 연결됨 (AI Logic)" 표시됨. `.gitignore`에 `.env` 포함 확인. |
| 2 | `npm run build` | ✅ 통과 | Vite 8.3.8, 경고 없음. dist/index.html 8.12 kB + 번들 88.44 kB. |
| 3 | UI 렌더링 (실제 Chrome) | ✅ 통과 | 헤드리스 Chrome 157에서 4개 기능·상태 표시줄·배지 전부 정상 렌더링 (스크린샷은 검증자 보관, `/tmp/bh-verify/`). 한국어 UI 정상. |
| 4 | 클라우드 AI 호출 (ONLY_IN_CLOUD, 기능 3 홍보 문구) | ❌ 실패 — 401 | 프로브 #1 (App Check 없음): `FAILED in 142,942 ms`, `AI: Error fetching from https://firebasevertexai.googleapis.com/v1beta/projects/sajangnim-ai-assistant/models/gemini-3.5-flash-lite:generateContent: [401 Unauthorized] Firebase App Check token is invalid. (AI/fetch-error)`. 요청이 Vertex AI 엔드포인트까지 도달했고, 거부 사유가 App Check 토큰뿐이라 설정값·모델명(`gemini-3.5-flash-lite`)·백엔드(Gemini Developer API)는 유효한 것으로 판단됨. |
| 5 | 클라우드 AI 호출 (고정 디버그 토큰 첨부, 미등록 상태) | ❌ 실패 — 401 (예상된 동작) | 프로브 #3 (고정 디버그 토큰 첨부): App Check 토큰 교환에서 `HTTP status: 403` (미등록 토큰이라 교환 거부), AI 호출 `FAILED in 2,403 ms`, 같은 401. 디버그 토큰 경로의 동작 방식이 확인됨 — 토큰을 콘솔에 등록하면 이 단계가 통과해야 함. |
| 6 | App Check 강제 여부 | ✅ 확인됨 — 강제 ON | 프로브 #1·#3 모두 401. AI Logic 안내 워크플로우가 강제를 자동 설정한다는 기존 노트와 일치. |
| 7 | 로컬 디버그 토큰 방식 | ✅ 코드 정상, 콘솔 등록만 남음 | SDK 소스 대조 완료: `self.FIREBASE_APPCHECK_DEBUG_TOKEN`을 `true`나 문자열로 설정하면 디버그 제공자가 전달한 제공자(ReCaptchaV3Provider)를 **대체**한다. 앱의 localhost 분기는 이 방식대로 구현돼 있음. 브라우저 테스트에서 콘솔에 `Firebase App Check debug token: ...` 출력 확인됨. **등록이 안 돼 있으면 토큰 교환이 403으로 거부됨 (프로브 #3 실측).** |
| 8 | 호스팅용 reCAPTCHA v3 제공자 | ❌ 사용 불가 — 콘솔 등록 중단됨 | Firebase 콘솔 문구 실측: "reCAPTCHA 클래식은 지원 중단되었습니다. 대신 Google Cloud Fraud Defense를 사용하세요." 비밀 키 입력란 비활성화. Firebase 공식 문서도 Web 제공자를 **reCAPTCHA Enterprise만**으로 표기. 이미 발급받은 v3 사이트 키는 콘솔에 등록할 수 없어 App Check 검증에 쓸 수 없음. |
| 9 | 호스팅용 대안 (Fraud Defense / Enterprise) | ⚠️ 판단 완료, 발급은 미수행 | 공식 문서 기준: Enterprise는 무료 티어 월 10,000건 assessments까지 무료, Spark 플랜에서도 가능(결제 수단 등록 불필요). 단 Spark에서는 점수 레벨 4개(0.1/0.3/0.7/0.9)만 사용 가능. 코드에 `ReCaptchaEnterpriseProvider` 지원을 구현 완료 (`VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`가 있으면 우선 사용, 없으면 v3 폴백). Enterprise 키 생성·콘솔 등록은 브라우저 작업이 필요해 미수행 — 부모 단계로 남음. |
| 10 | 기기 내 AI (Gemini Nano) 실기 | ⚠️ 이 VM에서는 테스트 불가 — 미확인 | 헤드리스 Chrome 157에서 `LanguageModel` 전역자는 존재하나 `LanguageModel.availability()` = `'unavailable'`. 콘솔 경고: "On-device AI is disabled in Chrome settings. To use Built-In AI APIs, enable 'On-device AI' in chrome://settings/ai." + "The feature flag gating model execution was disabled." 헤드리스 환경이라 설정 토글·모델 다운로드가 안 됨. **실제 데스크톱 Chrome(녹화 머신)에서 확인 필요.** |
| 11 | 한국어 품질 (기기 내·클라우드) | ❌ 미확인 | 클라우드 호출이 401으로 막혀 실제 한국어 출력을 한 번도 보지 못함. 기기 내 모델도 위 이유로 미확인. 프롬프트 설계(영어 프롬프트 + "Respond in Korean" 지시)는 `src/prompts.js`에서 확인됨. 데모 폴백 문구는 한국어 템플릿이라 정상 출력됨. 토큰 등록 후 재검증 필요. |
| 12 | Firebase 콘솔 모니터링 기록 확인 | ❌ 미확인 | 성공한 클라우드 호출이 아직 없어 모니터링에 기록이 없음. 첫 성공 호출 후 콘솔 > AI Logic > 모니터링에서 확인 가능. |
| 13 | "기기 내 AI 준비하기" 버튼 | ✅ 수정 후 통과 (버그 1건 발견·수정) | 발견: 클릭 후 `initializeDeviceModel()`이 PREFER_ON_DEVICE 모드에서는 모델이 없어도 resolve되기 때문에(SDK 소스 확인), 기존 코드는 실패해도 무조건 "준비 완료"를 표시했음. 수정: 클릭 후 `getDeviceStatus()`로 실제 가용 상태를 확인해 문구를 표시하도록 변경 (`src/main.js`). 브라우저 재검증에서 "기기 내 AI를 사용할 수 없습니다 (unavailable) — 클라우드 AI로 동작합니다..."로 정확히 표시됨을 확인. |

## 수정한 코드 (이번 검증 중)

- `src/ai.js` — App Check 제공자 선택을 Enterprise 우선으로 변경.
  `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`가 있으면 `ReCaptchaEnterpriseProvider` 사용,
  없으면 기존 `ReCaptchaV3Provider`로 폴백. localhost 디버그 모드는 그대로 (디버그 플래그가 제공자를 대체).
- `src/firebaseConfig.js` — `RECAPTCHA_ENTERPRISE_SITE_KEY` export 추가 + v3 등록 중단 주석.
- `src/main.js` — "기기 내 AI 준비하기" 버튼이 실제 가용 상태를 확인해 표시하도록 수정.
- `.env.example` — Enterprise 키 항목 추가, v3는 구형 폴백으로 표기.
- `.env` — Enterprise 키 자리 표시자(주석) 추가. 값은 아직 없음.
- `docs/FIREBASE-SETUP.md` — 5절을 Enterprise 경로로 전면 정정.
- `.gitignore` — `.appcheck-debug-token`, `cloud-probe*.tmp.mjs` 추가.
- `.appcheck-debug-token` (신규, 로컬 전용) — 콘솔 등록용 고정 디버그 토큰 1개. **값은 이 문서에 적지 않음.**
- 프로브 스크립트(`cloud-probe*.tmp.mjs`)는 검증 후 삭제함. 재검증 절차는 아래 참조.

## 다음 단계 (부모·브라우저 필요 — 순서대로)

1. **고정 디버그 토큰 콘솔 등록 (로컬 검증용, 무료·즉시 가능)**
   - 토큰 값: `.appcheck-debug-token` 파일에 있음 (검증자 최종 보고에 별도 전달).
   - Firebase 콘솔 > **Security > App Check > Apps** 탭 > 웹 앱(`sajangnim-web`)의 메뉴(...) >
     **Manage debug tokens** > 토큰 추가.
   - 또는 Firebase CLI: `firebase appcheck:debugtokens:create <토큰> --project sajangnim-ai-assistant --app 1:1048448468624:web:0361d18d760b14446dfa15`
     (콘솔에 표시되는 명령어 그대로 사용).
   - ~~등록 후 검증자가 프로브 #3을 다시 실행해 클라우드 호출 성공(200 + 한국어 문구 3개)을 확인한다.
     성공하면 항목 4·11·12가 통과로 바뀐다.~~
   - ✅ **2026-11-21 14:35 재검증 완료 — 등록됨 (`'local-debug'`) + 고정 토큰 Node 프로브 성공
     (기능 3·기능 1 `in_cloud`, 한국어 품질 양호). 단, 브라우저 앱은 코드 변경이 필요함 —
     아래 "재검증" 절 R7의 1번(앱 코드에서 고정 토큰 사용)을 참조. 항목 4는 고정 토큰 경로에서
     통과로 바뀌었고, 항목 11은 통과(양호)로 바뀌었다. 항목 12(콘솔 모니터링)는 성공 호출이
     생겼으므로 이제 콘솔에서 확인 가능하다.
2. **reCAPTCHA Enterprise 키 발급 + 등록 (호스팅용, 무료 티어)**
   - Google Cloud 콘솔 > 프로젝트 `sajangnim-ai-assistant` > **Security > Fraud Defense** >
     reCAPTCHA Enterprise API 사용 설정 > **Web** 타입 키 생성 (도메인: `sajangnim-ai-assistant.web.app`,
     `sajangnim-ai-assistant.firebaseapp.com`, `localhost`).
   - Firebase 콘솔 > **Security > App Check** > 웹 앱에 Enterprise 제공자로 키 등록.
   - 발급받은 사이트 키를 `.env`의 `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`에 입력 → `npm run build` →
     호스팅 URL에서 기능 3 호출 확인.
   - 결제 수단 등록 불필요 (무료 티어 월 10,000건). Blaze 업그레이드 금지.
3. **기기 내 AI 실기 테스트 (녹화 머신의 데스크톱 Chrome에서)**
   - Chrome 139+ (권장 148+)에서 `chrome://settings/ai` > **On-device AI** 켜기 →
     `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` Enabled → 재시작 →
     앱에서 "기기 내 AI 준비하기" 클릭 (모델 다운로드 1–2GB, 몇 분 소요) →
     기능 1·2·4 실행해 한국어 결과가 나오는지, 배지가 "기기 내 AI"로 뜨는지 확인.
4. **한국어 품질 재검증** — 1번 완료 후 기능 1(문의 요약)·2(답장 초안)·3(홍보 문구)의 실제 한국어
   출력을 확인하고, 품질이 나쁘면 "클라우드로 다시 시도" 폴백 동작을 확인한다.
5. **데모 토큰 정리** — 디버깅이 끝나면 콘솔에서 디버그 토큰을 삭제한다
   (Firebase 안내 문구 기준).

## 환경 특이사항 (앱 결함이 아님)

- 이 VM은 `HTTP(S)_PROXY` 환경변수(egress 프록시)를 쓰며, Node는 `NODE_USE_ENV_PROXY=1`로 프록시를
  타서 Google API에 도달한다 (프로브 #1의 401이 그 증거). 반면 Puppeteer가 띄운 헤드리스 Chrome은
  프록시 환경변수를 물려받지 않아 Google 엔드포인트에 `ERR_TUNNEL_CONNECTION_FAILED`로 실패했다.
  그래서 브라우저 테스트의 AI 호출 실패는 "Failed to fetch"(네트워크)였고, Node 프로브의 실패는
  "401 App Check token is invalid"(인증)였다. **판정은 Node 프로브(401)를 기준으로 한다.**
  데모 영상 녹화는 이 VM의 헤드리스 Chrome이 아니라 네트워크가 정상인 데스크톱 Chrome에서 해야 한다.
- 프로브 #3은 App Check 자동 토큰 갱신 타이머 때문에 Node 프로세스가 종료되지 않아
  `timeout 170`으로 잘라서 결과를 받았다. 프로브 자체의 문제는 아님.

## 재검증 (2026-11-21 14:35 KST) — 디버그 토큰 'local-debug' 콘솔 등록 후

배경: 부모 보고로 Firebase 콘솔 > App Check > Manage debug tokens에 고정 디버그 토큰이
`'local-debug'` 이름으로 등록됨 (프로젝트 `sajangnim-ai-assistant`, 앱 `sajangnim-web`).
이전 검증의 실패(프로브 #1·#3, 401)가 해소되는지, `.env` 배선·Node 프로브·헤드리스 Chrome
3단계로 재검증했다. **이 절에도 API 키·디버그 토큰 값을 적지 않음.**

### R1. `.env` 배선 확인

- `VITE_APPCHECK_DEBUG=true` 확인됨 (디버그 모드 ON).
- **고정 토큰 변수는 없음**: `VITE_APPCHECK_DEBUG_TOKEN`이 `.env`에 존재하지 않음
  (`grep` 0건). 즉 `.env`에는 "디버그 모드를 켜라"는 설정만 있고, 어떤 고정 토큰을
  쓸지는 지정돼 있지 않다.
- `src/ai.js`의 localhost 분기는 `self.FIREBASE_APPCHECK_DEBUG_TOKEN = true`로 설정한다.

### R2. SDK 동작 대조 (firebase 13.4.0 / @firebase/app-check 소스, 실측)

`initializeDebugMode()`의 동작:

- 토큰이 **문자열**이면 그 문자열을 그대로 디버그 토큰으로 사용한다.
- 토큰이 **`true`**이면 `readOrCreateDebugTokenFromStorage()`를 타서 IndexedDB에 저장된
  토큰을 읽고, 없으면 `crypto.randomUUID()`로 **새 랜덤 토큰을 생성·저장**하고
  콘솔에 `Firebase App Check debug token: ...`를 출력한다.
- 따라서 현재 앱 코드(`= true`)가 브라우저에서 쓰는 토큰은 콘솔에 등록된 고정 토큰이
  **아니라 프로필별 랜덤 UUID**이다. 등록만으로는 브라우저 앱이 고쳐지지 않는 구조다.

### R3. Node 프로브 — 고정 토큰 (등록 유효성, 결정적 테스트)

방법: 이전 프로브 #3과 동일한 경로. `.appcheck-debug-token`을 런타임에만 읽어
메모리에 두고, `self.FIREBASE_APPCHECK_DEBUG_TOKEN`에 문자열로 설정한 뒤
`initializeAppCheck` → `getAI(GoogleAIBackend)` → `ONLY_IN_CLOUD`
(`gemini-3.5-flash-lite`)로 앱의 실제 프롬프트(`src/prompts.js`, promo-sample 데이터)를 호출.
Node에는 DOM이 없어 `ReCaptchaV3Provider`는 `initialize()`에서 `document` 참조로
죽으므로, 디버그 모드에서는 `provider.getToken()`이 호출되지 않고 디버그 토큰 교환
경로를 탄다는 SDK 소스 대조에 근거해 DOM 없는 `CustomProvider`로 대체했다
(토큰 교환 요청 자체는 브라우저와 완전히 동일). 프로브 스크립트는 검증 후 삭제.

| 항목 | 결과 |
|---|---|
| 기능 3 홍보 문구 (ONLY_IN_CLOUD) | ✅ **SUCCESS — 9,912 ms, `inferenceSource=in_cloud`** |
| 기능 1 문의 요약 (PREFER_ON_DEVICE → 클라우드 폴백) | ✅ **SUCCESS — 7,904 ms, `inferenceSource=in_cloud`** |
| 401 "Firebase App Check token is invalid" | ✅ **해소됨 — 등록이 유효함이 확인됨** |

기능 3 실제 출력 (전문, 한국어 품질 판정용):
> 1. 고소한 흑임자 크림 라떼와 매장에서 직접 구운 딸기케이크가 준비되어 있는 온담카페에서 따뜻한 하루를 보내보세요.
> 2. 아이 의자가 마련되어 있어 부모님과 아이 모두 편안하게 머물 수 있는 조용한 동네 카페입니다.
> 3. 바쁜 일상에서 벗어나 천천히 여유를 즐길 수 있는 아늑한 공간에서 향긋한 커피 한 잔을 만나보세요.

기능 1 실제 출력 (전문):
> ```json
> {
>   "summary": [
>     "내일 오후 2시 4명 예약 문의",
>     "아이 동반으로 조용한 자리 요청",
>     "케이크 사전 주문 가능 여부 문의"
>   ],
>   "urgent": true,
>   "urgent_reason": "내일 방문 예정인 예약 및 준비 관련 문의임"
> }
> ```

### R4. 한국어 품질 판정 (처음 실측 — 이전 검증 항목 11 해소)

- **기능 3**: 자연스러운 한국어. 입력에 있던 사실(흑임자 크림 라떼, 직접 구운 딸기케이크,
  아이 의자, 조용한 동네 카페)만 사용하고 가격·할인·수상 같은 허위 주장을 지어내지 않음.
  이모지 없음, 각 1~2문장 형식 준수. 3개 문구가 서로 다른 각도(메뉴 / 아이 동반 / 분위기)로
  갈려서 홍보 문구로 쓸 만함. **품질 양호.**
- **기능 1**: JSON 스키마 정확 (`summary` 3줄 + `urgent` + `urgent_reason`).
  3줄 요약이 문의의 핵심(예약 인원·시간, 조용한 자리, 케이크 사전 주문)을 빠짐없이 잡음.
  `urgent: true` 판단이 합리적 (내일 방문 예약 건). **품질 양호.**
- 단, 표본은 각 1회씩이다. 본격적인 품질 평가는 여러 입력으로 반복해 볼 것.

### R5. 브라우저 테스트 — vite preview + 헤드리스 Chrome 157 (2회, CDP)

방법: `npm run build` 후 `vite preview --port 4173` 서빙, 헤드리스 Chrome 157(CDP)으로
접속해 promo-sample 입력 → promo-run 클릭 → 배지·출력·오류를 실측. 콘솔에 찍힌
디버그 토큰이 등록된 고정 토큰과 같은지는 메모리에서만 비교해 MATCH/MISMATCH만 기록했다.

| 항목 | 결과 |
|---|---|
| 상태 표시줄 | "Firebase 연결됨 (AI Logic)" — 정상 |
| 기능 3 배지 | ❌ **"데모 모드 · AI 미연결"** — 클라우드 호출 실패, 데모 템플릿 출력 |
| 콘솔 디버그 토큰 vs 등록된 고정 토큰 | ❌ **MISMATCH — 2회 실행 모두 불일치** (콘솔 출력 4회 전부) |
| AI 호출 오류 | `Failed to fetch` (AI/error) — 401이 아니라 네트워크 도달 실패 |
| 네트워크 실패 | v1: `ERR_NO_SUPPORTED_PROXIES` 10건 (인증 포함 프록시 URL을 `--proxy-server`에 그대로 넘김) / v2: `ERR_TUNNEL_CONNECTION_FAILED` 11건 (인증 없는 프록시 + CDP Fetch auth 처리에도 `authRequired` 미발생 — CONNECT 단계에서 실패) |
| Google 엔드포인트 응답 기록 | 없음 (도달 자체가 안 됨) |

해석:
- **토큰 불일치가 확정적이다.** 앱이 쓰는 토큰은 등록된 고정 토큰이 아니므로,
  네트워크가 되더라도 토큰 교환에서 403 → AI 호출 401이 될 것이 확정적이다
  (미등록 토큰의 403→401은 이전 프로브 #3에서 이미 실측한 동일 경로).
- **이 VM의 헤드리스 Chrome은 Google 엔드포인트에 도달하지 못한다.**
  egress 프록시에 인증이 필요하고, 헤드리스 Chrome은 프록시 인증을
  비대화식으로 처리하지 못한다 (v2에서 CDP `Fetch.continueWithAuth`를 시도했으나
  CONNECT 단계에서 `authRequired` 이벤트 자체가 발생하지 않음).
  따라서 브라우저 경로의 401을 이 VM에서 직접 관측하는 것은 불가하고,
  최종 브라우저 확인은 네트워크가 정상인 데스크톱 Chrome에서 해야 한다
  (이전 검증의 환경 특이사항과 동일).
- 기기 내 AI 상태는 `unavailable`로 동일하게 표시됨 — 이 VM에서는 여전히 테스트 불가.

### R6. 결론 (재검증)

1. **콘솔 등록은 유효하다.** 고정 토큰 경로의 클라우드 호출이 성공했고 401이 해소됐다
   (기능 3·기능 1 모두 `in_cloud`). 등록 자체는 할 일을 다 했다.
2. **브라우저 앱은 코드 변경 없이는 고쳐지지 않는다.** 앱이 `= true`로 랜덤 토큰을
   쓰기 때문에 등록된 토큰을 사용하지 않는다 (MISMATCH 실측).
3. **한국어 품질은 양호하다** (기능 3·기능 1 각 1회 표본 기준).
4. 기기 내 AI 실기는 여전히 데스크톱 Chrome에서만 가능하다.

### R7. 부모 단계 (재검증 이후 — 순서대로)

1. **앱 코드에서 고정 토큰 사용 (로컬 검증용, 필수)** — 다음 중 하나로 변경:
   - (권장) `.env`에 새 변수 `VITE_APPCHECK_DEBUG_TOKEN`을 추가하고
     `src/firebaseConfig.js`에서 export한 뒤, `src/ai.js`의 localhost 분기를
     `self.FIREBASE_APPCHECK_DEBUG_TOKEN = APPCHECK_DEBUG_TOKEN || true` 형태로 변경.
     고정 토큰이 있으면 그 문자열을 쓰고, 없으면 기존 `true`(랜덤) 동작으로 폴백.
     `.env`는 `.gitignore`에 있어 커밋되지 않는다.
     ⚠️ **토큰 값은 검증 보고서·문서에는 적지 않으며, 이번 검증에서는
     `.env`에 토큰 값을 직접 적지 않았다** — 값 입력은 부모 단계에서
     `.appcheck-debug-token` 파일의 값을 그대로 옮기면 된다.
   - 변경 후 `npm run build` → `vite preview` → 헤드리스 Chrome에서 기능 3 재실행 시
     배지가 "클라우드 AI · Gemini"로 바뀌는지 확인 (이 VM의 Chrome 네트워크 문제로
     401 해소까지는 이 VM에서 확인이 안 될 수 있고, 그 경우 데스크톱 Chrome에서 확인).
2. **데모 토큰 정리** — 디버깅이 끝나면 콘솔에서 `'local-debug'` 토큰을 삭제한다
   (Firebase 안내 문구 기준).
3. **기기 내 AI 실기 + 데모 영상** — 기존 다음 단계 2·3번과 동일 (변경 없음).

## 참고 링크 (공식 문서)

- Firebase App Check (Web 제공자 = reCAPTCHA Enterprise):
  https://firebase.google.com/docs/app-check
- App Check + reCAPTCHA Enterprise (Web):
  https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider
- Firebase AI Logic + App Check:
  https://firebase.google.com/docs/ai-logic/app-check
- App Check 디버그 제공자 (Web):
  https://firebase.google.com/docs/app-check/web/debug-provider
