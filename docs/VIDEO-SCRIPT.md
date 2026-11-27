# 데모 영상 대본·스토리보드·녹화 체크리스트

요구사항: 3분 이내, YouTube 공개, 영어 내레이션 또는 영어 자막.
방식: 화면 녹화 + 영어 TTS 내레이션 (부모가 제작). 녹화는 Firebase 설정·호스팅 완료 후에 진행.

## 녹화 장소 (2026-11-27 확인)
- **권장: 노트북 로컬호스트** — `npm run dev` 후 http://localhost:5173 접속. 디버그 토큰('local-debug', 콘솔 등록됨)으로 클라우드 호출이 동작하므로 Enterprise 키 없이 녹화 가능. 이 경로로 녹화할 것.
- 호스팅 URL 녹화는 Enterprise 키 발급·등록·배포 완료 후에만 가능 (키 없으면 호스팅 사이트는 데모 폴백만 뜸).
- VM 헤드리스 브라우저로는 녹화 불가 (데모 폴백만 뜸).

## 녹화 전 체크리스트
- [ ] 데스크톱 Chrome 148+ (웹 Prompt API 안정 버전) — `chrome://settings/help`에서 확인
- [ ] `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` → Enabled, Chrome 재시작
- [ ] 콘솔에서 `await LanguageModel.availability()` → `available` 확인 (다운로드 중이면 완료까지 대기)
- [ ] 호스팅 URL에서 앱 접속, 상태 표시줄 "Firebase 연결됨" 확인
- [ ] 각 기능 예시 데이터를 미리 준비 (앱 내 "예시 채우기" 버튼 사용)
- [ ] 녹화 화면: 브라우저 창만, 알림 끄기, 북마크 바 숨기기, 1920×1080
- [ ] 녹화 전 각 기능을 한 번씩 미리 실행해 결과 확인 (특히 기기 내 AI 한국어 결과 품질)

## 스토리보드 (총 약 2분 30초)

| 시간 | 화면 | 내레이션 (영어) |
|---|---|---|
| 0:00–0:15 | 앱 첫 화면, 상태 표시줄 클로즈업 | "Small shop owners answer the same customer messages every day. Meet Shopkeeper AI Assistant — a web app that helps them reply faster." |
| 0:15–0:30 | 상태 표시줄 + "기기 내 AI 준비하기" 클릭 | "It runs on your device with Gemini Nano when it can, and in the cloud with Gemini when it must. Firebase AI Logic picks the path automatically." |
| 0:30–1:00 | 기능 1: 문의 요약 (예시 채우기 → 요약하기 → 결과 + "기기 내 AI" 배지) | "A customer message comes in while the owner is busy. On-device AI summarizes it in three lines and flags urgent ones — no data leaves the device." |
| 1:00–1:25 | 기능 2: 답장 초안 (톤 "친절하게" 선택 → 초안) | "Then it drafts a reply in the tone the owner picks. Fast, private, on-device." |
| 1:25–1:55 | 기능 3: 홍보 문구 (가게 정보 입력 → 문구 3개 + "클라우드 AI" 배지) | "Writing promo copy is harder work, so this one goes to the cloud. Same app, same Firebase AI Logic — just a different mode." |
| 1:55–2:20 | 기능 4: 단골 메모 정리 (예시 채우기 → 표로 정리 → 저장된 표) | "Regulars' notes become a tidy table, saved in the browser. The owner remembers who likes what." |
| 2:20–2:30 | 전체 화면 + 푸터 (하이브리드 설명) | "Shopkeeper AI Assistant — fast on-device, powerful in the cloud. Built with Firebase AI Logic for BuildHybridAI 2026." |

## 내레이션 대본 (전문 — TTS용)
1. "Small shop owners answer the same customer messages every day. Meet Shopkeeper AI Assistant — a web app that helps them reply faster."
2. "It runs on your device with Gemini Nano when it can, and in the cloud with Gemini when it must. Firebase AI Logic picks the path automatically."
3. "A customer message comes in while the owner is busy. On-device AI summarizes it in three lines and flags urgent ones — no data leaves the device."
4. "Then it drafts a reply in the tone the owner picks. Fast, private, on-device."
5. "Writing promo copy is harder work, so this one goes to the cloud. Same app, same Firebase AI Logic — just a different mode."
6. "Regulars' notes become a tidy table, saved in the browser. The owner remembers who likes what."
7. "Shopkeeper AI Assistant — fast on-device, powerful in the cloud. Built with Firebase AI Logic for BuildHybridAI 2026."

## 자막
- 영어 내레이션을 그대로 자막으로 사용 (TTS 음성 + 영어 자막 동시 제공).
- 화면의 한국어 UI는 자막으로 번역하지 않고, 내레이션에서 설명한다.

## 편집 메모
- 각 기능 구간은 결과 배지("기기 내 AI" / "클라우드 AI")가 화면에 보이는 순간을 2초 이상 유지할 것.
- 배지가 "데모 모드"로 뜨면 그 테이크는 폐기하고 Firebase 연결 상태를 확인한 뒤 다시 녹화할 것.
- BGM 없이, 내레이션만. 길이는 3분을 넘기지 말 것 (목표 2분 30초).
