# Devpost submission — final copy (English)

Everything below is ready to paste into the #BuildHybridAI 2026 submission form.
Replace the three `TBD` links (hosted URL, video URL, repository URL is known) once the
recording and the deploy are done.

---

## Project name

Shopkeeper AI Assistant

## Elevator pitch (≤ 200 chars)

A Korean-first assistant for small shops: fast, private jobs run on-device with Gemini
Nano, long creative jobs go to Gemini in the cloud — one Firebase AI Logic hybrid app.

## Thumbnail / gallery

- `docs/screenshots/ui-en.png` (English UI, full page)
- `docs/screenshots/ui-ko.png` (Korean UI, full page)

## Platform

Web (Chrome)

## Inspiration

A neighbourhood cafe owner answers the same four kinds of messages every day — a
booking request, a "why were you closed?" note, a promo post that never gets written,
and a pile of scribbled notes about regulars. They do not want a chatbot; they want the
boring part done while their hands are full. And they work in Korean, on a laptop that
is often offline or on a metered connection, with customer messages they would rather
not paste into yet another cloud box.

That is exactly the shape of problem hybrid inference solves: the short, private,
repetitive jobs should never leave the device, and only the long creative job needs
the cloud.

## What it does

Shopkeeper AI Assistant is a bilingual (Korean/English) web app with four features:

1. **Missed-inquiry summary** — paste a customer message; get a 3-line summary plus an
   urgency flag. Runs on-device first.
2. **Reply draft** — pick a tone (warm / concise / formal) and get a reply draft the
   owner can send as-is. On-device first.
3. **Promo copy** — enter the shop's details and get three promotional messages. Long
   creative work, so this one is cloud-only.
4. **Regular-customer notes** — free-form memos become a tidy table, saved in the
   browser. On-device first.

Every result carries a badge naming the path that actually ran — *On-device AI ·
Gemini Nano*, *Cloud AI · Gemini*, or *Demo mode* — because a hybrid app that does not
tell you which half ran is just a claim.

## How we built it

- **Firebase AI Logic hybrid inference** (`firebase/ai`): `getGenerativeModel` with
  `InferenceMode.PREFER_ON_DEVICE` for features 1, 2 and 4, and
  `InferenceMode.ONLY_IN_CLOUD` for feature 3. The gateway, fallback and routing are the
  SDK's, not ours — we only declare the intent per task.
- `model.initializeDeviceModel()` is called from a user gesture, with download progress
  in the status panel; `result.response.inferenceSource` then drives the on-screen
  badge, so the hybrid behaviour is observable, not asserted.
- **App Check** is enforced for AI Logic (debug provider on localhost, reCAPTCHA
  Enterprise on the hosted site). No API key is shipped in the client: the Firebase web
  config is injected at build time from `.env`.
- **Bilingual UI** — one dictionary, browser-language detection, a remembered toggle;
  the prompt builders ask for output in the selected language so a Korean owner gets
  Korean drafts and an English-speaking reviewer gets English ones.
- Vite + vanilla JS, no framework, no backend of our own, Firebase Hosting on the free
  Spark plan.
- Every AI call is wrapped in a 30-second timeout and falls through to the next path,
  so a flaky network can never leave the button spinning.
- All sample data uses a fictional shop ("온담카페" / "Ondam Cafe"). No real business,
  review or award is claimed.

## Challenges we ran into

- **On-device inference is single-turn only.** No chat history, no tools, no
  system-prompt juggling: every feature had to be designed as one self-contained prompt
  that returns either plain text or a small JSON object. That constraint ended up
  improving the product — each of the four features is one button, not a conversation.
- **Gemini Nano does not officially support Korean.** The prompts are written in English
  (which the on-device model handles well) and explicitly ask for the user's language as
  output; a "retry in the cloud" button is always one click away when on-device quality
  is not good enough for a customer-facing message.
- **App Check is not optional.** Every AI Logic call without a valid token fails with
  401, and the classic reCAPTCHA v3 provider can no longer be registered in the console,
  so the hosted site needs a reCAPTCHA Enterprise key — a console step that is easy to
  discover late.
- **A shaped bug, not a hard one:** opening the dev server through `[::1]` skipped the
  localhost branch, so the app waited on a provider that could never answer. We added
  IPv6 loopback to the localhost check and a timeout on every call.

## Accomplishments that we're proud of

- A real hybrid app where a judge can *see* the hybrid working: run feature 1 and the
  badge says on-device; run feature 3 and it says cloud — same screen, same SDK.
- It never shows a blank screen. No Firebase config → demo mode (clearly labelled). No
  on-device model → cloud. No network → demo. The badge always tells the truth.
- Bilingual by construction, so the same build serves a Korean shop owner and an
  English-speaking judge without a fork.
- 22 unit tests plus a Playwright smoke test that drives the built app in both
  languages, and a production build with no warnings.

## What we learned

- Hybrid inference is a **product decision per feature**, not a global switch. The
  question is not "where can this run?" but "should this leave the device?" — customer
  messages and regulars' notes should not; a marketing paragraph may.
- App Check belongs in the design from day one when the model endpoint is reachable from
  client code.
- Being honest in the UI (a demo badge instead of a fake answer) costs nothing and buys
  the user's trust in every other badge.

## What's next for Shopkeeper AI Assistant

- Photo input: read a handwritten memo or a menu photo with multimodal on-device
  inference.
- A saved shop profile so the promo-copy feature reuses the real menu and hours.
- On-device quality testing with real shop owners on their own laptops, and a Korean
  tone preset per shop type (cafe / salon / cleaning).
- Offline queue for promo copy: draft on-device, upgrade in the cloud when the
  connection returns.

## Built with

`firebase` · `firebase-ai-logic` · `gemini-nano` · `gemini` · `app-check` ·
`recaptcha-enterprise` · `javascript` · `vite` · `html` · `css` · `firebase-hosting`

## Try it out (links for the form)

- **Hosted app:** `TBD — Firebase Hosting URL after deploy`
- **Video demo (YouTube, public, ≤ 3 min, English narration + subtitles):** `TBD`
- **Code repository (public, MIT):**
  https://github.com/kdjkdj1234567890-bit/shopkeeper-ai-assistant
- **Local run:** `npm install && cp .env.example .env && npm run dev` (runs in demo mode
  without a `.env`, so judges can review the whole UI with no setup)

## Testing instructions for judges

1. Open the hosted URL (or run locally as above). The app opens in English for an
   English browser, Korean for a Korean browser; the header toggle switches languages.
2. Press **Fill example** then **Summarize** in feature 1. The result badge shows which
   path ran. On a laptop without the on-device model, the app falls back to cloud AI; on
   a browser with no Firebase configuration, it shows a clearly labelled demo result.
3. Press **Retry in the cloud** to force the cloud path for features 1, 2 and 4.
4. Feature 3 always runs in the cloud (that is the point of the hybrid split).
5. Feature 4 writes to `localStorage` only — nothing leaves the browser.

## What we built during the submission period

This is a **new project**, created entirely inside the #BuildHybridAI 2026 submission
period (Nov 11 – Nov 30, 2026): the four features, the on-device/cloud wiring, the App
Check setup, the bilingual UI, the UI/UX, the documentation and the test suite. No
pre-existing application was incorporated. Dated build notes are in `PROGRESS.md`.

---

## 제출 체크리스트 (2026-11-28 현재)

- [x] GitHub 공개 저장소 + MIT 라이선스 파일 (About에 MIT 표시) — 원격 푸시 완료
- [x] 코드 내 Firebase AI Logic **실제 호출** (`src/ai.js`의 `getGenerativeModel` +
      `generateContent`, `inferenceSource` 사용) — 요강의 "imported and actually called" 충족
- [x] App Check 강제 + 디버그 토큰 허용 경로 (요강 명시 허용)
- [x] **영문 지원** — UI·출력 언어 토글 (요강 "must support English language use")
- [x] 영문 제출 설명글 (이 문서)
- [ ] 호스팅 URL (Firebase Hosting 배포 — 부모/사용자 단계: `npx firebase-tools login`
      후 `npx firebase-tools deploy --only hosting`, Enterprise 키 필요)
- [ ] 데모 영상 3분 이내 YouTube 공개 업로드 (docs/VIDEO-SCRIPT.md, 영어 내레이션+자막)
- [ ] Devpost 폼 최종 제출 (마감 2026-11-30 14:00 PT = 12/01 07:00 KST)
