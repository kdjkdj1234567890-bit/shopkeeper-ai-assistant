// AI layer — all cloud AI goes through Firebase AI Logic only.
// On-device inference uses the Firebase AI Logic hybrid API (Chrome Prompt
// API / Gemini Nano underneath). No raw API keys anywhere in the code.
//
// Verified against firebase 13.4.0 / @firebase/ai 3.1.0 typings:
//   getAI(app, { backend: new GoogleAIBackend() })
//   getGenerativeModel(ai, { mode, inCloudParams, onDeviceParams })
//   InferenceMode: PREFER_ON_DEVICE / ONLY_ON_DEVICE / ONLY_IN_CLOUD / PREFER_IN_CLOUD
//   model.initializeDeviceModel(onProgress) — must run after a user gesture
//   result.response.inferenceSource === 'on_device' | 'in_cloud'
//   Default hybrid cloud fallback model in this SDK: 'gemini-3.5-flash-lite'
import { initializeApp } from 'firebase/app';
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
  ReCaptchaEnterpriseProvider,
} from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode } from 'firebase/ai';
import {
  FIREBASE_CONFIG,
  RECAPTCHA_SITE_KEY,
  RECAPTCHA_ENTERPRISE_SITE_KEY,
  APPCHECK_DEBUG,
  APPCHECK_DEBUG_TOKEN,
} from './firebaseConfig.js';

const CLOUD_MODEL = 'gemini-3.5-flash-lite'; // SDK default for hybrid cloud fallback

let app = null;
let ai = null;
let models = null;
let deviceInitPromise = null;

export function isFirebaseConfigured() {
  return FIREBASE_CONFIG !== null;
}

/** Initialize Firebase + AI Logic. Safe to call repeatedly. */
export async function initAI() {
  if (!FIREBASE_CONFIG) return { configured: false };
  if (app) return { configured: true };

  app = initializeApp(FIREBASE_CONFIG);

  // App Check is enforced for AI Logic (verified 2026-11-21: calls without a
  // valid token fail with 401 "Firebase App Check token is invalid").
  // Localhost: debug provider prints a token in the console that must be
  // registered in Firebase console > App Check > Manage debug tokens.
  //   (SDK-verified: setting self.FIREBASE_APPCHECK_DEBUG_TOKEN makes the
  //   debug provider override whatever provider is passed below.)
  // Hosted site: reCAPTCHA Enterprise provider. Classic reCAPTCHA v3 can NO
  // longer be registered in the Firebase console (deprecated) — the v3 key
  // is kept only as a fallback and will not verify.
  try {
    const isLocalhost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '::1' ||
      window.location.hostname === '[::1]';
    if (APPCHECK_DEBUG && isLocalhost) {
      // Fixed registered token first; fall back to SDK-generated token.
      self.FIREBASE_APPCHECK_DEBUG_TOKEN = APPCHECK_DEBUG_TOKEN || true;
    }
    if (RECAPTCHA_ENTERPRISE_SITE_KEY) {
      initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_ENTERPRISE_SITE_KEY),
        isTokenAutoRefreshEnabled: true,
      });
    } else if (RECAPTCHA_SITE_KEY) {
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(RECAPTCHA_SITE_KEY),
        isTokenAutoRefreshEnabled: true,
      });
    }
  } catch (e) {
    console.warn('[AI] App Check init failed (continuing):', e);
  }

  ai = getAI(app, { backend: new GoogleAIBackend() });
  models = {
    // Fast everyday jobs: try on-device first, fall back to cloud.
    hybrid: getGenerativeModel(ai, {
      mode: InferenceMode.PREFER_ON_DEVICE,
      inCloudParams: { model: CLOUD_MODEL },
    }),
    // Long creative jobs: cloud only.
    cloud: getGenerativeModel(ai, {
      mode: InferenceMode.ONLY_IN_CLOUD,
      inCloudParams: { model: CLOUD_MODEL },
    }),
  };
  return { configured: true };
}

/** Check whether the on-device Prompt API is present and its model state. */
export async function getDeviceStatus() {
  if (typeof LanguageModel === 'undefined') {
    return { api: false, status: 'not_supported' };
  }
  try {
    const status = await LanguageModel.availability();
    return { api: true, status }; // 'available' | 'downloadable' | 'downloading' | 'unavailable'
  } catch (e) {
    return { api: true, status: 'error', error: String(e && e.message ? e.message : e) };
  }
}

/**
 * Trigger the on-device model download / init.
 * MUST be called from a user gesture (button click). Best-effort: never
 * throws — PREFER_ON_DEVICE falls back to cloud if on-device is not ready.
 */
export function ensureDeviceModel(onProgress) {
  if (deviceInitPromise) return deviceInitPromise;
  deviceInitPromise = (async () => {
    try {
      await initAI();
      if (!models) return false;
      await models.hybrid.initializeDeviceModel(onProgress);
      return true;
    } catch (e) {
      console.warn('[AI] initializeDeviceModel failed (cloud fallback will be used):', e);
      return false;
    }
  })();
  return deviceInitPromise;
}

/**
 * A stuck AI call must never freeze the UI forever (verified 2026-11-27:
 * in a network-blocked browser a hybrid call hung with the button stuck on
 * "생각 중…" and no error shown). Each attempt gets a 30 s budget, then
 * falls through to the next attempt / demo fallback.
 */
const CALL_TIMEOUT_MS = 30000;
function withTimeout(promise, ms) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`AI 호출 시간 초과 (${ms / 1000}초)`)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

/**
 * Run one single-turn generation.
 * @param {Object} opts
 * @param {string} opts.prompt - prompt text
 * @param {boolean} [opts.forceCloud=false] - use ONLY_IN_CLOUD model
 * @param {Function} [opts.demoFallback] - () => string, used only when every AI path fails
 * @returns {{text: string, source: 'on_device'|'in_cloud'|'demo', error?: string}}
 */
export async function generate({ prompt, forceCloud = false, demoFallback = null }) {
  await initAI();

  if (!FIREBASE_CONFIG) {
    return { text: demoFallback ? demoFallback() : '(데모 모드: Firebase 미설정)', source: 'demo' };
  }

  // Best-effort on-device warm-up (triggers model download on first use).
  if (!forceCloud) {
    ensureDeviceModel().catch(() => {});
  }

  try {
    const model = forceCloud ? models.cloud : models.hybrid;
    const result = await withTimeout(model.generateContent(prompt), CALL_TIMEOUT_MS);
    const source = result.response.inferenceSource || 'in_cloud';
    return { text: result.response.text(), source };
  } catch (e) {
    console.warn('[AI] primary model failed, trying cloud:', e);
  }

  try {
    const result = await withTimeout(models.cloud.generateContent(prompt), CALL_TIMEOUT_MS);
    return { text: result.response.text(), source: 'in_cloud' };
  } catch (e2) {
    console.warn('[AI] cloud failed, using demo fallback:', e2);
    return {
      text: demoFallback ? demoFallback() : '(AI 호출 실패 — 데모 모드로 표시합니다)',
      source: 'demo',
      error: String(e2 && e2.message ? e2.message : e2),
    };
  }
}

/** Extract a JSON block ({...} or [...]) from model output, or null. */
export function extractJson(text) {
  if (!text) return null;
  const objMatch = text.match(/\{[\s\S]*\}/);
  const arrMatch = text.match(/\[[\s\S]*\]/);
  const candidate =
    objMatch && arrMatch
      ? objMatch.index <= arrMatch.index
        ? objMatch[0]
        : arrMatch[0]
      : objMatch
        ? objMatch[0]
        : arrMatch
          ? arrMatch[0]
          : null;
  if (!candidate) return null;
  try {
    return JSON.parse(candidate);
  } catch {
    return null;
  }
}
