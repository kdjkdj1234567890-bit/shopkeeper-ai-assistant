# 데모 영상 대본·스토리보드·녹화 체크리스트 (v2 — 2026-11-28)

요구사항: 3분 이내, YouTube 공개, 영어 내레이션 또는 영어 자막, 플랫폼에서 실제 동작하는
화면이 포함되어야 함.

v2 변경점: 앱이 한/영 이중 언어가 되었으므로 **영어 UI 장면을 반드시 1개 이상 넣는다**
(심사위원이 "영문 지원" 요건을 영상에서 바로 확인할 수 있음). 내레이션은 그대로 영어.

## 녹화 장소
- **권장: 노트북 로컬호스트** — `npm run dev` 후 http://localhost:5173 (또는 127.0.0.1:5173).
  디버그 토큰('local-debug', 콘솔 등록됨)으로 클라우드 호출이 동작하므로 Enterprise 키 없이 녹화 가능.
- **`localhost` 또는 `127.0.0.1`로 열 것** — `[::1]`은 11/27에 수정했지만 녹화는 안전한 주소로.
- 호스팅 URL 녹화는 Enterprise 키 발급·등록·배포 완료 후에만 가능.

## 녹화 전 체크리스트
- [ ] 데스크톱 Chrome 148+ — `chrome://settings/help`
- [ ] `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` → Enabled, 재시작
- [ ] 콘솔에서 `await LanguageModel.availability()` → `available` (다운로드 중이면 완료까지 대기)
- [ ] 상태 표시줄 "Firebase 연결됨 (AI Logic)" 확인 — "데모 모드"로 뜨면 그 테이크는 폐기
- [ ] **브라우저 언어를 영어로 두고 녹화 시작** (영어 UI로 시작 → 중간에 한국어로 전환해 이중 언어 시연)
- [ ] 창 크기 1920×1080, 알림 끄기, 북마크 바 숨기기
- [ ] 기능 1·2·3·4를 미리 한 번씩 실행해 결과 품질 확인

## 스토리보드 (총 약 2분 30초)

| 시간 | 화면 | 내레이션 (영어) |
|---|---|---|
| 0:00–0:15 | 영어 UI 첫 화면, 상태 표시줄 클로즈업 | "Small shop owners answer the same customer messages every day. Meet Shopkeeper AI Assistant." |
| 0:15–0:30 | 상태 표시줄 + "Prepare on-device AI" 클릭, 진행률 표시 | "It runs on the device with Gemini Nano when it can, and in the cloud with Gemini when it must. Firebase AI Logic picks the path automatically." |
| 0:30–1:00 | 기능 1: Fill example → Summarize → 결과 + "On-device AI" 배지 | "A customer message arrives while the owner's hands are full. On-device AI summarizes it in three lines and flags the urgent ones — the message never leaves the laptop." |
| 1:00–1:25 | 기능 2: Tone "Formal" → Draft reply | "Then it drafts a reply in the tone the owner picks. Fast, private, on-device." |
| 1:25–1:55 | 기능 3: 가게 정보 → Write copy → 문구 3개 + "Cloud AI" 배지 | "Writing promo copy is harder work, so this one goes to the cloud. Same app, same Firebase AI Logic — only the mode changes." |
| 1:55–2:10 | 기능 4: Notes → Tidy into a table → 저장된 표 | "Regulars' notes become a tidy table, kept in the browser." |
| 2:10–2:22 | 헤더의 언어 토글 클릭 → 한국어 UI로 전환, 같은 기능 1 재실행 | "And because the owners are Korean, the whole app — and every draft it writes — switches to Korean with one click." |
| 2:22–2:30 | 전체 화면 + 푸터 | "Shopkeeper AI Assistant — fast on-device, powerful in the cloud. Built with Firebase AI Logic for BuildHybridAI 2026." |

## 내레이션 대본 (전문 — TTS용)

1. "Small shop owners answer the same customer messages every day. Meet Shopkeeper AI Assistant."
2. "It runs on the device with Gemini Nano when it can, and in the cloud with Gemini when it must. Firebase AI Logic picks the path automatically."
3. "A customer message arrives while the owner's hands are full. On-device AI summarizes it in three lines and flags the urgent ones — the message never leaves the laptop."
4. "Then it drafts a reply in the tone the owner picks. Fast, private, on-device."
5. "Writing promo copy is harder work, so this one goes to the cloud. Same app, same Firebase AI Logic — only the mode changes."
6. "Regulars' notes become a tidy table, kept in the browser."
7. "And because the owners are Korean, the whole app — and every draft it writes — switches to Korean with one click."
8. "Shopkeeper AI Assistant — fast on-device, powerful in the cloud. Built with Firebase AI Logic for BuildHybridAI 2026."

## 자막
- 영어 내레이션을 그대로 자막으로 사용 (TTS 음성 + 영어 자막 동시 제공).
- 화면의 한국어 구간(2:10 이후)은 자막에서 그대로 설명하므로 별도 번역 불필요.

## YouTube 업로드 정보 (복사용)
- 제목: `Shopkeeper AI Assistant — on-device + cloud AI for small shops (#BuildHybridAI 2026)`
- 설명:
  ```
  A bilingual (Korean/English) assistant for small neighbourhood shops. Fast, private
  jobs run on-device with Gemini Nano; long creative jobs go to Gemini in the cloud —
  all through Firebase AI Logic hybrid inference. Every result shows which path ran.

  Built for #BuildHybridAI 2026.
  Code: https://github.com/kdjkdj1234567890-bit/shopkeeper-ai-assistant
  ```
- 공개(Public)로 업로드, 아동용 아님, 카테고리 Science & Technology

## 편집 메모
- 각 기능 구간은 결과 배지("On-device AI" / "Cloud AI")가 화면에 보이는 순간을 2초 이상 유지.
- 배지가 "Demo mode"로 뜨면 그 테이크는 폐기하고 Firebase 연결 상태를 확인한 뒤 재녹화.
- BGM 없이 내레이션만. 3분을 넘기지 말 것 (목표 2분 30초).
