# Shopkeeper AI Assistant — 사장님 AI 비서

A web app for small neighbourhood shops (cafes, hair salons, cleaning services) in
South Korea. Built for **#BuildHybridAI 2026**.

Fast everyday jobs run **on-device** with Gemini Nano (Chrome Prompt API); long
creative jobs run **in the cloud** with Gemini — all through **Firebase AI Logic**
hybrid inference. The screen always shows which path actually ran.

## Features

1. **Missed-inquiry summary** — paste a customer message, get a 3-line Korean
   summary plus an urgency flag. (On-device first)
2. **Reply draft** — pick a tone (warm / concise / formal) and get a Korean reply
   draft. (On-device first)
3. **Promo copy** — enter shop info, get 3 Korean promotional messages.
   (Cloud only — long creative work)
4. **Regular-customer notes** — free-form memos become a tidy table, saved in the
   browser (localStorage). (On-device first)

Every result carries a badge: **On-device AI · Gemini Nano**,
**Cloud AI · Gemini**, or **Demo mode** (when Firebase is not configured or every
AI path fails — a clearly labelled local template fallback, never presented as
real AI output).

## How the hybrid works

- `firebase/ai` `getGenerativeModel` with `InferenceMode.PREFER_ON_DEVICE`
  for features 1, 2, 4 and `InferenceMode.ONLY_IN_CLOUD` for feature 3.
- `model.initializeDeviceModel()` is called from a user gesture before the
  first on-device request.
- `result.response.inferenceSource` (`on_device` / `in_cloud`) drives the badge.
- App Check is enforced for AI Logic (mandatory since 2026-11-02); localhost
  uses the App Check debug provider, the hosted site uses reCAPTCHA Enterprise.
- On-device inference needs desktop Chrome 139+ and the
  `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` flag. Without
  it the app falls back to cloud automatically.

## Run locally

```bash
npm install
cp .env.example .env   # fill in your Firebase web config
npm run dev            # http://localhost:5173
```

Without a `.env` the app still runs in **demo mode** so the UI can be reviewed.

For local development, set `VITE_APPCHECK_DEBUG=true`, open the app, copy the
App Check debug token printed in the browser console, and register it in
Firebase console > App Check > Manage debug tokens.

## Build & deploy (Firebase Hosting, Spark plan — free)

```bash
npm run build
npx firebase-tools deploy --only hosting
```

Set the Firebase project first: `npx firebase-tools use --add` (or edit
`.firebaserc`). See `docs/FIREBASE-SETUP.md` for the exact console steps.

## Tech

- Vite + vanilla JS, no framework
- `firebase` 13.4.0 (`firebase/app`, `firebase/app-check`, `firebase/ai`)
- No API keys in the code. No paid services. No backend of our own.

## Demo data

All sample texts use a fictional shop ("온담카페" / Ondam Cafe). No real
business, reviews, or awards are claimed anywhere in the app.

## License

MIT — see `LICENSE`.
