// Firebase web config.
// Real values come from environment variables (see .env.example).
// The web apiKey is public-safe by design (it only identifies the project),
// but we keep it out of the repo anyway. Without values the app runs in
// clearly-labelled DEMO MODE (local template fallback, no AI calls).
// `import.meta.env` is injected by Vite at build time; in plain Node it is
// undefined, so fall back to an empty object (all values missing → demo mode).
const env = (import.meta.env || {});
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: env.VITE_FIREBASE_APP_ID || '',
};

const hasAllValues = Object.values(config).every((v) => typeof v === 'string' && v.length > 0);

export const FIREBASE_CONFIG = hasAllValues ? config : null;

// reCAPTCHA v3 site key for App Check in production (hosted site).
// NOTE (2026-11-21 실기 검증): Firebase 콘솔에서 클래식 reCAPTCHA v3
// 제공자 등록은 지원 중단됨 — 콘솔은 Web 제공자로 reCAPTCHA Enterprise만
// 받는다. 따라서 호스팅용으로는 아래 ENTERPRISE 키를 사용해야 한다.
// v3 키는 콘솔 등록이 안 돼 App Check 토큰 검증에 쓸 수 없다.
export const RECAPTCHA_SITE_KEY = env.VITE_RECAPTCHA_SITE_KEY || '';

// reCAPTCHA Enterprise (Fraud Defense) site key for App Check on the hosted site.
// 발급: Google Cloud 콘솔 > Fraud Defense에서 Web 키 생성 (무료 티어 월 10,000건,
// Spark 플랜에서도 가능 — 결제 수단 등록 불필요) → Firebase 콘솔 > App Check에 등록.
export const RECAPTCHA_ENTERPRISE_SITE_KEY = env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY || '';

// Set VITE_APPCHECK_DEBUG=true in .env for local development only.
// This makes the SDK print a debug token in the console that must be
// registered in Firebase console > App Check > Manage debug tokens.
// NEVER enable this in a production build.
export const APPCHECK_DEBUG = env.VITE_APPCHECK_DEBUG === 'true';

// Fixed debug token registered in the console ('local-debug').
// When set, the app uses this exact token instead of letting the SDK
// generate a random one (which would not match any registered token).
// Local development only — never ship in a production build.
export const APPCHECK_DEBUG_TOKEN = env.VITE_APPCHECK_DEBUG_TOKEN || '';
