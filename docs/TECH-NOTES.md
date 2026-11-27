# 기술 확인 노트 — 2026-11-21

확인일: 2026-11-21. 출처는 Firebase 공식 문서 + 설치된 SDK 타입 정의.
확인 안 된 항목은 "미확인"으로 표기.

## 확인됨

### Firebase AI Logic 하이브리드 (웹)
- 출처: https://firebase.google.com/docs/ai-logic/hybrid/web/get-started (2026-11-21 열람)
- 조건: Firebase AI Logic SDK v12.5.0+, 데스크톱 Chrome 139+.
- 플래그: `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` → Enabled 후 재시작.
- API (firebase 13.4.0 / @firebase/ai 3.1.0 타입 정의에서 직접 확인):
  - `getAI(app, { backend: new GoogleAIBackend() })`
  - `getGenerativeModel(ai, { mode, inCloudParams, onDeviceParams })`
  - `InferenceMode`: `PREFER_ON_DEVICE` / `ONLY_ON_DEVICE` / `ONLY_IN_CLOUD` / `PREFER_IN_CLOUD`
  - `model.initializeDeviceModel(onDownloadProgress)` — 사용자 제스처(버튼 클릭) 이후, `generateContent` 전에 호출.
  - `result.response.inferenceSource` = `'on_device'` | `'in_cloud'`
  - `inCloudParams`는 `ModelParams` (필수 필드 `model: string`).
  - 이 SDK 버전의 하이브리드 기본 클라우드 폴백 모델: `gemini-3.5-flash-lite` (SDK 소스에서 확인). 앱은 이 값을 명시적으로 사용.
- 기기 내 추론 지원 범위: 단일 턴 텍스트 생성만 (채팅 불가), 스트리밍/비스트리밍, 텍스트 입력 또는 텍스트+이미지(JPEG/PNG) 입력, JSON/Enum 구조화 출력 가능.
- 미지원 (기기 내): 이미지 생성, 오디오·비디오·PDF 입력, 멀티턴 채팅, 도구(function calling 등), URL 파일 입력. 이 기능들은 클라우드로 폴백 가능하나 `ONLY_ON_DEVICE`에서는 예외 발생.
- App Check: AI Logic 안내 워크플로우가 자동으로 App Check 강제(enforce)를 설정. 2026-11-02부터 AI Logic에 App Check 강제 의무화 (freeCodeCamp 정리 기준 — 공식 공지 원문은 미확인, 앱 동작에는 영향 없음).
- 로컬 개발: `self.FIREBASE_APPCHECK_DEBUG_TOKEN = true`를 `initializeAppCheck` 전에 설정 → 콘솔에 디버그 토큰 출력 → 콘솔 > App Check > Manage debug tokens에 등록.
- 프로덕션: `ReCaptchaV3Provider(siteKey)` 또는 `ReCaptchaEnterpriseProvider`.

### Chrome Prompt API (LanguageModel)
- `window.ai`는 구식(deprecated). 현재 전역자는 `LanguageModel`.
- 가용 상태: `await LanguageModel.availability()` → `'available'` | `'downloadable'` | `'downloading'` | `'unavailable'`.
- 웹 안정화: 확장 프로그램은 Chrome 138부터, 웹 페이지는 Chrome 148부터 안정 (2026-10-22 기준 문서, dev.to 정리). Firebase 문서는 웹 기기 내 추론을 Chrome 139+로 표기 — 두 문서의 버전 표기가 다름. 앱은 런타임에 `LanguageModel` 존재 여부와 `availability()`로 직접 확인하므로 버전 표기 차이와 무관하게 동작.
- 모델: Gemini Nano, 첫 사용 시 다운로드(약 1–2GB), 저장 공간 10GB 미만이면 제거될 수 있음.
- 지원 언어 (여러 2차 출처 기준): 텍스트 입출력 영어·일본어·스페인어·독일어·프랑스어. **한국어는 목록에 없음.**

## 미확인 (실기 테스트 필요)

1. **한국어 기기 내 추론 품질**: Gemini Nano가 한국어 프롬프트·한국어 출력을 얼마나 잘 처리하는지 미확인. 앱은 영어 프롬프트에 "Respond in Korean" 지시를 넣고, 결과가 나쁘면 "클라우드로 다시 시도" 버튼으로 폴백하는 구조로 설계. 실기 테스트: Chrome 148+ 데스크톱에서 예시 문의로 1·2·4번 기능 실행 후 결과 품질 확인.
2. **App Check 강제 시 로컬 디버그 토큰 동작**: 문서상 절차대로 구현했으나 이 프로젝트의 실제 Firebase 프로젝트로 아직 검증 안 됨 (프로젝트 미생성).
3. **클라우드 모델명 `gemini-3.5-flash-lite`의 실제 호출 가능 여부**: SDK 기본값이라 코드상 유효하나, 실제 프로젝트·리전에서 호출이 되는지는 Firebase 설정 후 확인 필요.
4. **데모 녹화 머신의 Chrome 버전·모델 다운로드 상태**: 부모가 녹화 시 확인 (VIDEO-SCRIPT.md 체크리스트 참조).

## 설계상 우회책
- Firebase 미설정 시: 데모 모드 (로컬 규칙 기반, "데모 모드" 배지 명시).
- 기기 내 AI 없음/실패 시: PREFER_ON_DEVICE가 클라우드로 자동 폴백. 클라우드까지 실패 시 데모 폴백 (오류 메시지 표시).
- 한국어 품질 문제 시: 기능별 "클라우드로 다시 시도" 버튼 (PREFER_IN_CLOUD 재호출).
