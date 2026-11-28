# Shopkeeper AI Assistant — 사장님 AI 비서

An AI assistant for small neighbourhood shops (cafes, hair salons, cleaning services)
in South Korea. Built for **#BuildHybridAI 2026**.

Fast everyday jobs run **on-device** with Gemini Nano (Chrome Prompt API); long
creative jobs run **in the cloud** with Gemini — both through **Firebase AI Logic
hybrid inference**. Every screen shows which path actually ran.

**Bilingual: Korean and English.** Korean is the default for Korean browsers, English
everywhere else; the toggle in the header switches instantly and is remembered. Both
the UI and the generated output follow the selected language.

[![English UI](docs/screenshots/ui-en.png)](docs/screenshots/ui-en.png)

## Features

1. **Missed-inquiry summary** — paste a customer message, get a 3-line summary plus
   an urgency flag. (On-device first)
2. **Reply draft** — pick a tone (warm / concise / formal) and get a reply draft in
   the shop owner's language. (On-device first)
3. **Promo copy** — enter shop details, get 3 promotional messages.
   (Cloud only — long creative work)
4. **Regular-customer notes** — free-form memos become a tidy table, saved in the
   browser (localStorage). (On-device first)

Every result carries a badge: **On-device AI · Gemini Nano**, **Cloud AI · Gemini**, or
**Demo mode** (when Firebase is not configured or every AI path fails — a clearly
labelled local template fallback, never presented as real AI output).

## How the hybrid works

```
user click
   │
   ├─ Firebase AI Logic getGenerativeModel(mode)
   │      │
   │      ├─ PREFER_ON_DEVICE ──▶ Gemini Nano (Chrome Prompt API)
   │      │        └─ not available / fails ──▶ cloud fallback (same SDK)
   │      │
   │      └─ ONLY_IN_CLOUD ────▶ Gemini in the cloud
   │
   └─ result.response.inferenceSource ('on_device' | 'in_cloud') → on-screen badge
```

- Features 1, 2 and 4 use `InferenceMode.PREFER_ON_DEVICE`; feature 3 uses
  `InferenceMode.ONLY_IN_CLOUD`.
- `model.initializeDeviceModel()` is called from a user gesture before the first
  on-device request, with download progress shown in the status panel.
- `result.response.inferenceSource` drives the badge, so the hybrid behaviour is
  visible rather than claimed.
- If the on-device model is missing, the app keeps working in the cloud; if the cloud
  is unreachable too, it degrades to demo mode instead of a blank screen.
- Every AI call has a 30-second timeout, so a stuck request can never freeze the UI.

### Code map

| Path | Role |
|---|---|
| `src/ai.js` | Firebase init, App Check, AI Logic models, generation with timeout and fallback |
| `src/firebaseConfig.js` | Reads the Firebase web config from env (no secrets in code) |
| `src/prompts.js` | The four prompt builders; output language follows the UI language |
| `src/main.js` | UI wiring, status panel, badges, localStorage for customer notes |
| `src/i18n.js` | Korean/English dictionary, language detection and persistence |
| `src/demo.js` | Local rule-based fallbacks used only in demo mode |
| `src/json.js` | Dependency-free JSON extraction from model output |

## Security and App Check

- **App Check is enforced for AI Logic** (mandatory since 2026-11-02). Localhost uses
  the App Check debug provider (a debug token registered in the console is accepted in
  this hackathon); the hosted site uses reCAPTCHA Enterprise.
- **No API keys in the code.** The Firebase web config comes from `.env`, which is
  git-ignored; `.env.example` documents every variable. The web `apiKey` only
  identifies the project but is kept out of the repository anyway.
- The app stores customer notes in `localStorage` only. No backend of our own, no
  analytics, no third-party data sharing.

## Run locally

```bash
npm install
cp .env.example .env   # fill in your Firebase web config
npm run dev            # http://localhost:5173
```

Without a `.env` the app still runs in **demo mode** so the UI can be reviewed.

For local development, set `VITE_APPCHECK_DEBUG=true`, open the app, copy the App Check
debug token printed in the browser console, and register it in
Firebase console > App Check > Manage debug tokens. `VITE_APPCHECK_DEBUG_TOKEN` lets
you pin an already-registered token.

## Tests

```bash
npm test                  # 22 unit tests: i18n parity, prompts, JSON extraction, demo mode
npm run build             # production build (vite)
python3 tests/browser_smoke.py   # optional: drives the built app in Chromium (Playwright)
```

The unit tests run on Node's built-in test runner with no test framework dependency.
The browser smoke test checks both languages end to end: heading and labels switch,
the language choice survives a reload, all four features produce output, and the page
throws no errors.

## Build & deploy (Firebase Hosting, Spark plan — free)

```bash
npm run build
npx firebase-tools deploy --only hosting
```

Set the Firebase project first: `npx firebase-tools use --add` (or edit `.firebaserc`).
See `docs/FIREBASE-SETUP.md` for the exact console steps.

## Tech

- Vite + vanilla JS, no framework, no backend
- `firebase` 13.4.0 (`firebase/app`, `firebase/app-check`, `firebase/ai`)
- No paid services. No API keys in the code.

## Demo data

All sample texts use a fictional shop ("온담카페" / "Ondam Cafe"). No real business,
reviews, or awards are claimed anywhere in the app.

## Built for #BuildHybridAI 2026

- Platform: **Web (Chrome)** — Gemini Nano via Firebase AI Logic.
- What was built during the submission period (2026-11-11 → 2026-11-30): the whole
  application — the four features, the bilingual UI, the on-device/cloud mode wiring,
  the status panel with model download progress, the App Check setup, this
  documentation and the test suite. See `PROGRESS.md` for dated notes.
- Judging criteria map: **Technological implementation** → `src/ai.js` (real
  `InferenceMode` use, `inferenceSource`-driven badge, timeout + fallback), App Check,
  no-key client; **Design** → one coherent four-step flow, live status, honest badges,
  bilingual UI; **Potential impact** → Korean micro-business owners answering the same
  messages daily, on-device first for privacy and cost; **Quality of the idea** →
  the on-device/cloud boundary is drawn per task type (short private jobs vs long
  creative jobs) instead of being a global switch.

## License

MIT — see `LICENSE`.
