# Devpost 제출 설명글 초안 (영어)

> 아래는 Devpost 제출 폼에 붙여넣을 초안. 호스팅 URL·GitHub 저장소 URL·데모 영상
> URL은 확정되는 대로 교체할 것.

---

## Inspiration
Small shop owners — cafes, hair salons, cleaning services — answer the same
customer messages every day, often while their hands are full. They do not
need a chatbot. They need a quiet helper that summarizes what came in, drafts
a reply in their tone, and remembers their regulars. That is what we built.

## What it does
Shopkeeper AI Assistant is a Korean web app with four features:

1. **Missed-inquiry summary** — paste a customer message; get a 3-line summary
   plus an urgency flag.
2. **Reply draft** — pick a tone (warm / concise / formal) and get a Korean
   reply draft.
3. **Promo copy** — enter shop info and get three promotional messages.
4. **Regular-customer notes** — free-form memos become a tidy table, saved in
   the browser.

Every result shows a badge naming the path that actually ran: on-device AI,
cloud AI, or demo mode.

## How we built it
- **Firebase AI Logic hybrid inference** (`firebase/ai`, `getGenerativeModel`
  with `InferenceMode`): features 1, 2 and 4 use `PREFER_ON_DEVICE`
  (Gemini Nano on-device, automatic cloud fallback); feature 3 uses
  `ONLY_IN_CLOUD` because long creative writing belongs in the cloud.
- `model.initializeDeviceModel()` is called from a user gesture, and
  `result.response.inferenceSource` drives the on-screen badge, so the hybrid
  behaviour is visible, not just claimed.
- **App Check** is enforced for AI Logic (reCAPTCHA Enterprise on the hosted site,
  debug provider on localhost). No API keys live in the client code.
- Vite + vanilla JS, no framework, no backend of our own. Firebase Hosting
  (Spark plan).
- All sample data uses a fictional shop ("Ondam Cafe"). No real business,
  reviews, or awards are claimed.

## Challenges we ran into
- On-device inference only supports single-turn text generation, so every
  feature had to be designed as one self-contained prompt — no chat history.
- Gemini Nano's supported languages do not officially include Korean, so we
  prompt in English and ask for Korean output, and every feature has a
  "retry in the cloud" button as a fallback.
- The on-device model needs a first-time download on desktop Chrome 139+,
  so the app shows live download progress and keeps working in the cloud
  while it downloads.

## Accomplishments that we're proud of
- A real hybrid app where the user can *see* the hybrid working: the badge
  changes with the path that actually ran.
- The app stays useful with no connection and no Firebase config at all —
  it degrades to a clearly labelled demo mode instead of a blank screen.

## What we learned
- Hybrid inference is a design decision, not a config flag: short, private,
  repeatable jobs belong on-device; long creative jobs belong in the cloud.
- App Check is part of the product, not an afterthought, when the Gemini API
  is reachable from client code.

## What's next for Shopkeeper AI Assistant
- On-device Korean quality testing on real shop owners' phones and laptops.
- Photo input: read a handwritten memo or a menu photo with multimodal
  on-device inference.
- A shared shop profile so the promo-copy feature can reuse the shop's real
  menu and hours.

---

## 제출 체크리스트 (2026-11-27 현재)
- [x] GitHub 공개 저장소 준비 — 로컬 git 저장소 완료 (커밋 2개, 브랜치 master, MIT 라이선스, README 포함). 원격 생성+푸시는 부모 몫: `gh auth login` 후 `gh repo create kdjkdj1234567890-bit/shopkeeper-ai-assistant --public --source=. --remote=origin --push`
- [ ] 호스팅 URL (Firebase Hosting) — 부모 몫: `npx firebase-tools login` 후 `npx firebase-tools deploy --only hosting` (`.firebaserc`에 프로젝트 설정 완료). 단, Enterprise 키를 먼저 `.env`에 넣고 rebuild해야 호스팅에서 클라우드 AI가 동작함.
- [ ] 데모 영상 YouTube 공개 URL (3분 이내, 영어 내레이션+자막) — 부모 몫: 노트북 로컬호스트(`npm run dev` → http://localhost:5173)에서 녹화 (Enterprise 키 없이 가능). 호스팅 URL 녹화는 Enterprise 키+배포 완료 후.
- [x] 플랫폼 선택: Web (Chrome)
- [x] 위 설명글 초안 완료 (2026-11-27: reCAPTCHA v3 → Enterprise 문구 정정)
