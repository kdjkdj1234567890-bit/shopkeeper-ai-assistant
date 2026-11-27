# Firebase 설정 단계 — 부모(브라우저)용

이 문서는 브라우저가 필요한 콘솔 작업을 순서대로 정리한 것이다.
아래 값을 받아오면 `~/workspace/buildhybridai/.env`에 넣어 앱에 연결한다.
유료 결제 금지 — Spark(무료) 플랜 유지, 결제 수단 등록 금지.

## 1. Firebase 프로젝트 생성
1. https://console.firebase.google.com/ 접속 (Google 로그인).
2. "프로젝트 추가" → 프로젝트 이름 입력 (예: `sajangnim-ai-assistant`).
3. Google Analytics 설정 화면이 나오면 **사용 안 함**으로 진행 (AI Logic에 불필요).
4. 프로젝트 생성 완료 대기.

## 2. AI Logic 활성화 (Gemini Developer API)
1. 왼쪽 메뉴 **AI Services > AI Logic** (또는 **Build > AI Logic**) 클릭.
2. **Get started** 클릭 → 안내 워크플로우 진행.
3. Gemini API 제공자 선택 화면에서 **Gemini Developer API** 선택 (무료 시작, 결제 불필요).
4. 안내에 따라 필요한 API·리소스 설정을 완료. 이 단계에서 **App Check 강제(enforce)** 가 자동으로 설정된다.
5. 웹 앱 등록 단계가 나오면 앱 닉네임 입력 (예: `sajangnim-web`) → Firebase 구성 값 표시.

## 3. 받아올 값 (`.env`에 입력)
프로젝트 설정 (톱니바퀴 > Project settings) > "내 앱" > 웹 앱(`</>`)에서 확인:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## 4. App Check — 로컬 디버그 토큰
1. `.env`에 `VITE_APPCHECK_DEBUG=true` 설정 후 `npm run dev` 실행.
2. 브라우저 콘솔에 출력되는 디버그 토큰 복사 (형식: `AppCheck debug token: "xxxxxxxx-..."`).
3. 콘솔 > **Security > App Check > Apps 탭** → 해당 앱의 메뉴(...) > **Manage debug tokens** → 토큰 등록.
4. 토큰은 절대 코드·GitHub에 커밋하지 말 것.

## 5. App Check — 호스팅용 reCAPTCHA Enterprise (배포 시) — 2026-11-21 실기 검증으로 정정됨

⚠️ **클래식 reCAPTCHA v3는 Firebase 콘솔 등록이 지원 중단됨.** 콘솔 > Security > App Check에서
"reCAPTCHA 클래식은 지원 중단되었습니다. 대신 Google Cloud Fraud Defense를 사용하세요."라고
표시되며 비밀 키 입력란이 비활성화된다. 이미 발급받은 v3 사이트 키는 콘솔에 등록할 수 없어
App Check 토큰 검증에 쓸 수 없다. 호스팅용으로는 아래 Enterprise 경로를 사용해야 한다.

1. Google Cloud 콘솔(https://console.cloud.google.com/) > 프로젝트 `sajangnim-ai-assistant` 선택.
2. **Security > Fraud Defense** 페이지로 이동 → reCAPTCHA Enterprise API 사용 설정(안내가 뜨면).
3. **Web** 타입 키 생성, 도메인에 `sajangnim-ai-assistant.web.app`, `sajangnim-ai-assistant.firebaseapp.com`, `localhost` 입력.
   (무료 티어: 월 10,000건 assessments까지 무료 — Spark 플랜에서도 가능, 결제 수단 등록 불필요.
   단, Spark에서는 점수 레벨 4개(0.1/0.3/0.7/0.9)만 사용 가능하고 전체 11단계는 Blaze(유료) 필요 — 기본값으로 충분.)
4. Firebase 콘솔 > **Security > App Check > Apps 탭** → 웹 앱(`sajangnim-web`) 선택 → 제공자
   **reCAPTCHA Enterprise** 선택 → 3번에서 만든 사이트 키 입력 → 등록.
5. 사이트 키를 `.env`의 `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`에 입력 (앱 코드는 이 키가 있으면
   Enterprise 제공자를 우선 사용하고, 없으면 v3 제공자로 폴백한다 — 단 v3는 검증이 안 되므로
   Enterprise 키가 사실상 필수).
6. 배포 후 호스팅 URL에서 AI 호출이 되는지 확인 (기능 3 홍보 문구 생성으로 확인 — 클라우드 전용).

참고: AI Logic은 App Check 강제 상태가 실측 확인됨 (토큰 없이 호출하면 401
"Firebase App Check token is invalid"). 디버그 토큰·Enterprise 키 중 하나라도 등록돼 있어야
클라우드 호출이 동작한다. 자세한 검증 결과는 docs/VERIFICATION-2026-11-21.md 참조.

## 6. Firebase Hosting 배포
1. 로컬에서 `npm run build` 후 `npx firebase-tools deploy --only hosting` 실행.
   (firebase-tools가 없으면 `npm install -g firebase-tools` — 무료.)
2. `npx firebase-tools use --add`로 위 1번에서 만든 프로젝트를 선택 (또는 `.firebaserc`의 플레이스홀더를 실제 프로젝트 ID로 교체).
3. 배포 완료 후 호스팅 URL(예: `https://sajangnim-ai-assistant.web.app`)을 받아올 것.

## 7. 확인 체크리스트 (설정 후)
- [ ] 로컬(`npm run dev`)에서 상태 표시줄에 "Firebase 연결됨" 표시
- [ ] "기기 내 AI 준비하기" 클릭 시 모델 다운로드 진행 표시
- [ ] 기능 1 실행 시 배지가 "기기 내 AI" 또는 "클라우드 AI"로 표시됨
- [ ] 기능 3 실행 시 배지가 "클라우드 AI"로 표시됨
- [ ] 호스팅 URL에서 동일하게 동작
- [ ] Firebase 콘솔 > AI Logic > 모니터링에 클라우드 호출 기록 보임 (기기 내 호출은 모니터링에 안 뜸 — 정상)
