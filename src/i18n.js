// Bilingual UI (Korean / English).
//
// Why this exists: the #BuildHybridAI 2026 rules require that "the Application
// must, at a minimum, support English language use", and that submission
// materials be in English. Small shop owners in Korea work in Korean, so Korean
// stays the default for a Korean browser and English is the default everywhere
// else. The toggle is in the header and the choice is remembered.
//
// This module has no dependencies on the DOM at import time, so the whole
// dictionary can be unit-tested in Node (see tests/i18n.test.js).

export const LANGS = ['ko', 'en'];
const STORAGE_KEY = 'sajangnim-lang';

export const DICT = {
  ko: {
    'app.title': '사장님 AI 비서 — 동네 가게를 위한 하이브리드 AI',
    'lang.switch': 'English',
    'common.thinking': '생각 중…',

    'hero.h1': '사장님 AI 비서',
    'hero.subtitle':
      '동네 가게 사장님을 위한 AI 비서 — 빠른 일은 <strong>기기 내 AI</strong>로, 긴 창작은 <strong>클라우드 AI</strong>로. 인터넷이 없어도, 요금 걱정 없이.',
    'hero.hybridNote':
      '하이브리드 추론: Firebase AI Logic이 기기 내 Gemini Nano와 클라우드 Gemini 사이를 자동으로 오가며, 화면에 실제로 어떤 경로로 처리했는지 표시합니다.',

    'status.h2': '지금 상태',
    'status.browser': '브라우저',
    'status.device': '기기 내 AI',
    'status.firebase': 'Firebase',
    'status.checking': '확인 중…',
    'status.firebaseConnected': 'Firebase 연결됨 (AI Logic)',
    'status.firebaseMissing': 'Firebase 미설정 — 데모 모드로 동작',
    'status.chromeOk': 'Chrome {version} (데스크톱)',
    'status.chromeNo': 'Chrome이 아님 — 기기 내 AI 불가',
    'status.deviceNoApi': 'Prompt API 없음 — 클라우드 AI로 동작',
    'status.deviceAvailable': '기기 내 AI 사용 가능 (모델 다운로드됨)',
    'status.deviceDownloadable': '기기 내 AI 모델 다운로드 가능 — "기기 내 AI 준비하기"를 눌러주세요',
    'status.deviceDownloading': '기기 내 AI 모델 다운로드 중 — "기기 내 AI 준비하기"를 눌러주세요',
    'status.deviceUnavailable': '기기 내 AI 사용 불가 ({status}) — 클라우드 AI로 동작',
    'status.prepare': '기기 내 AI 준비하기',
    'status.preparing': '기기 내 AI 모델 준비 중… (첫 실행 시 다운로드가 몇 분 걸릴 수 있습니다)',
    'status.progress': '기기 내 AI 모델 다운로드 중… {percent}%',
    'status.ready': '준비 완료 — 이제 기기 내 AI로 빠르게 처리합니다.',
    'status.notReady':
      '기기 내 AI를 사용할 수 없습니다 ({status}) — 클라우드 AI로 동작합니다. 데스크톱 Chrome 설정에서 On-device AI를 켜고 다시 시도해 보세요.',
    'status.deviceNote':
      '기기 내 AI는 데스크톱 Chrome 139+에서 동작합니다. 첫 실행 시 모델 다운로드가 몇 분 걸릴 수 있습니다. 기기 내 AI가 없으면 클라우드 AI로 자동 전환됩니다.',

    'badge.idle': '아직 실행 안 함',
    'badge.onDevice': '기기 내 AI · Gemini Nano',
    'badge.cloud': '클라우드 AI · Gemini',
    'badge.demo': '데모 모드 · AI 미연결',

    'summary.h2': '1. 부재중 문의 요약',
    'summary.desc': '손님 문의 글을 붙여넣으면 3줄 요약과 급한 일 여부를 알려줍니다. (기기 내 AI 우선)',
    'summary.label': '문의 내용',
    'summary.placeholder': '예) 내일 오후 2시에 4명 예약하고 싶은데…',
    'summary.run': '요약하기',
    'summary.sample': '예시 채우기',
    'summary.retry': '클라우드로 다시 시도',

    'reply.h2': '2. 답장 초안 작성',
    'reply.desc': '톤을 고르면 손님 문의에 대한 답장 초안을 써줍니다. (기기 내 AI 우선)',
    'reply.label': '문의 내용',
    'reply.placeholder': '예) 오늘 오후에 들렀는데 문이 닫혀 있었어요…',
    'reply.toneLabel': '답장 톤',
    'reply.toneKind': '친절하게',
    'reply.toneConcise': '간결하게',
    'reply.toneFormal': '정중하게',
    'reply.run': '초안 만들기',
    'reply.sample': '예시 채우기',
    'reply.retry': '클라우드로 다시 시도',

    'promo.h2': '3. 홍보 문구 생성',
    'promo.desc': '가게 정보를 넣으면 홍보 문구 3개를 만들어줍니다. 긴 창작이라 클라우드 AI로 처리합니다.',
    'promo.name': '가게 이름',
    'promo.namePlaceholder': '예) 온담카페',
    'promo.type': '가게 종류',
    'promo.typePlaceholder': '예) 동네 카페',
    'promo.specialty': '대표 메뉴 · 특기',
    'promo.specialtyPlaceholder': '예) 흑임자 크림 라떼와 직접 구운 딸기케이크',
    'promo.target': '오는 손님',
    'promo.targetPlaceholder': '예) 동네 주민, 아이와 오는 부모님',
    'promo.benefit': '이 가게만의 장점',
    'promo.benefitPlaceholder': '예) 조용한 좌석과 아이 의자',
    'promo.run': '문구 만들기',
    'promo.sample': '예시 채우기',

    'memo.h2': '4. 단골 메모 정리',
    'memo.desc': '흩어진 단골 메모를 표로 정리해 브라우저에 저장합니다. (기기 내 AI 우선)',
    'memo.label': '단골 메모',
    'memo.placeholder': '예) 김민수님은 아메리카노에 샷 추가를 좋아하시고…',
    'memo.run': '표로 정리하기',
    'memo.sample': '예시 채우기',
    'memo.retry': '클라우드로 다시 시도',
    'memo.tableTitle': '저장된 단골 표',
    'memo.colName': '손님',
    'memo.colNote': '좋아하는 것 / 메모',
    'memo.colNext': '다음에 할 일',
    'memo.empty': '저장된 단골 메모가 없습니다. 위에서 메모를 정리해 보세요.',
    'memo.added': '{count}건의 단골 메모를 표에 추가했습니다. (브라우저에만 저장됩니다)',
    'memo.cleared': '저장된 메모를 모두 지웠습니다.',
    'memo.clear': '저장된 메모 지우기',

    'urgent.prefix': '⚠ 급한 일: {reason}',
    'urgent.defaultReason': '오늘 처리 필요',
    'urgent.none': '급한 일 없음 — 천천히 답장해도 됩니다.',

    'err.needInquiry': '문의 내용을 붙여넣어 주세요.',
    'err.needSpecialty': '대표 메뉴·특기를 입력해 주세요.',
    'err.needMemo': '단골 메모를 입력해 주세요.',
    'err.aiFailed': 'AI 호출 실패로 데모 결과를 보여줍니다: {message}',
    'err.demoOnly': '(데모 모드: Firebase 미설정)',
    'err.aiUnavailable': '(AI 호출 실패 — 데모 모드로 표시합니다)',

    'footer.line1':
      '사장님 AI 비서 — #BuildHybridAI 2026 출품작. 모든 클라우드 AI 호출은 Firebase AI Logic을 통해 처리합니다. 예시 데이터는 가상의 가게(온담카페)를 사용했습니다. 실제 실적·후기가 아닙니다.',
    'footer.line2':
      '기기 내 AI는 데스크톱 Chrome 139+에서 Gemini Nano로 동작하며, 기기 내 AI가 없거나 실패하면 클라우드 Gemini로 자동 전환됩니다. Firebase가 설정되지 않은 상태에서는 데모 모드(로컬 규칙)로 동작합니다.',
  },

  en: {
    'app.title': 'Shopkeeper AI Assistant — hybrid on-device + cloud AI for small shops',
    'lang.switch': '한국어',
    'common.thinking': 'Thinking…',

    'hero.h1': 'Shopkeeper AI Assistant',
    'hero.subtitle':
      'An AI helper for small neighbourhood shops — fast jobs run on <strong>on-device AI</strong>, long creative jobs go to <strong>cloud AI</strong>. Works without a connection, without a bill.',
    'hero.hybridNote':
      'Hybrid inference: Firebase AI Logic moves between on-device Gemini Nano and cloud Gemini automatically, and every result shows which path actually ran.',

    'status.h2': 'Live status',
    'status.browser': 'Browser',
    'status.device': 'On-device AI',
    'status.firebase': 'Firebase',
    'status.checking': 'checking…',
    'status.firebaseConnected': 'Firebase connected (AI Logic)',
    'status.firebaseMissing': 'Firebase not configured — running in demo mode',
    'status.chromeOk': 'Chrome {version} (desktop)',
    'status.chromeNo': 'Not Chrome — on-device AI unavailable',
    'status.deviceNoApi': 'Prompt API missing — cloud AI will be used',
    'status.deviceAvailable': 'On-device AI available (model downloaded)',
    'status.deviceDownloadable': 'On-device model can be downloaded — press "Prepare on-device AI"',
    'status.deviceDownloading': 'On-device model downloading — press "Prepare on-device AI"',
    'status.deviceUnavailable': 'On-device AI unavailable ({status}) — cloud AI will be used',
    'status.prepare': 'Prepare on-device AI',
    'status.preparing': 'Preparing the on-device model… (the first download can take a few minutes)',
    'status.progress': 'Downloading on-device model… {percent}%',
    'status.ready': 'Ready — fast jobs now run on-device.',
    'status.notReady':
      'On-device AI is not available ({status}) — the app will use cloud AI. Turn on On-device AI in desktop Chrome settings and try again.',
    'status.deviceNote':
      'On-device AI runs in desktop Chrome 139+. The first run may download the model for a few minutes. If on-device AI is unavailable, the app falls back to cloud AI automatically.',

    'badge.idle': 'not run yet',
    'badge.onDevice': 'On-device AI · Gemini Nano',
    'badge.cloud': 'Cloud AI · Gemini',
    'badge.demo': 'Demo mode · AI not connected',

    'summary.h2': '1. Missed-inquiry summary',
    'summary.desc': 'Paste a customer message and get a 3-line summary plus an urgency flag. (on-device first)',
    'summary.label': 'Customer message',
    'summary.placeholder': 'e.g. Can I book a table for 4 tomorrow at 2pm…',
    'summary.run': 'Summarize',
    'summary.sample': 'Fill example',
    'summary.retry': 'Retry in the cloud',

    'reply.h2': '2. Reply draft',
    'reply.desc': 'Pick a tone and get a reply draft for the customer message. (on-device first)',
    'reply.label': 'Customer message',
    'reply.placeholder': 'e.g. I came by this afternoon and the door was closed…',
    'reply.toneLabel': 'Tone',
    'reply.toneKind': 'Warm',
    'reply.toneConcise': 'Concise',
    'reply.toneFormal': 'Formal',
    'reply.run': 'Draft reply',
    'reply.sample': 'Fill example',
    'reply.retry': 'Retry in the cloud',

    'promo.h2': '3. Promo copy',
    'promo.desc': 'Enter shop details and get three promotional messages. Long creative work runs in the cloud.',
    'promo.name': 'Shop name',
    'promo.namePlaceholder': 'e.g. Ondam Cafe',
    'promo.type': 'Type of shop',
    'promo.typePlaceholder': 'e.g. neighbourhood cafe',
    'promo.specialty': 'Specialty / menu',
    'promo.specialtyPlaceholder': 'e.g. black sesame cream latte, house-baked strawberry cake',
    'promo.target': 'Who comes in',
    'promo.targetPlaceholder': 'e.g. neighbours, parents with children',
    'promo.benefit': 'What makes it special',
    'promo.benefitPlaceholder': 'e.g. quiet seats and a kids chair',
    'promo.run': 'Write copy',
    'promo.sample': 'Fill example',

    'memo.h2': '4. Regular-customer notes',
    'memo.desc': 'Scattered notes about regulars become a tidy table, saved in this browser. (on-device first)',
    'memo.label': 'Notes',
    'memo.placeholder': 'e.g. Minsu likes an extra shot and comes every Saturday morning…',
    'memo.run': 'Tidy into a table',
    'memo.sample': 'Fill example',
    'memo.retry': 'Retry in the cloud',
    'memo.tableTitle': 'Saved regulars',
    'memo.colName': 'Customer',
    'memo.colNote': 'Likes / notes',
    'memo.colNext': 'Next action',
    'memo.empty': 'No saved notes yet. Tidy some notes above to start.',
    'memo.added': 'Added {count} note(s) to the table. (stored in this browser only)',
    'memo.cleared': 'All saved notes were cleared.',
    'memo.clear': 'Clear saved notes',

    'urgent.prefix': '⚠ Needs attention: {reason}',
    'urgent.defaultReason': 'handle today',
    'urgent.none': 'Nothing urgent — a reply can wait.',

    'err.needInquiry': 'Please paste the customer message first.',
    'err.needSpecialty': 'Please enter the specialty or main menu.',
    'err.needMemo': 'Please enter some customer notes first.',
    'err.aiFailed': 'The AI call failed, so this is the demo result: {message}',
    'err.demoOnly': '(demo mode: Firebase not configured)',
    'err.aiUnavailable': '(AI call failed — showing demo mode)',

    'footer.line1':
      'Shopkeeper AI Assistant — an entry for #BuildHybridAI 2026. Every cloud AI call goes through Firebase AI Logic. All sample data uses a fictional shop (Ondam Cafe); no real business, reviews or results are claimed.',
    'footer.line2':
      'On-device AI runs Gemini Nano in desktop Chrome 139+; when on-device AI is missing or fails, the app falls back to cloud Gemini automatically. With no Firebase configuration the app runs in demo mode (local rules).',
  },
};

let current = null;

/** Remembered choice, else the browser language (Korean browsers get Korean). */
export function detectLang() {
  if (current) return current;
  try {
    const saved = typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY);
    if (saved && LANGS.includes(saved)) return (current = saved);
  } catch {
    /* private mode: ignore */
  }
  const nav = (typeof navigator !== 'undefined' && navigator.language) || 'ko';
  current = nav.toLowerCase().startsWith('ko') ? 'ko' : 'en';
  return current;
}

export function getLang() {
  return current || detectLang();
}

export function setLang(lang) {
  if (!LANGS.includes(lang)) return getLang();
  current = lang;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  return lang;
}

export function toggleLang() {
  return setLang(getLang() === 'ko' ? 'en' : 'ko');
}

/** Translate a key, interpolating {placeholders}. Unknown keys fall back to Korean, then the key. */
export function t(key, vars) {
  const lang = getLang();
  const dict = DICT[lang] || DICT.ko;
  let text = dict[key];
  if (text === undefined) text = DICT.ko[key];
  if (text === undefined) return key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m
  );
}

/**
 * Apply the dictionary to static markup.
 *   data-i18n="key"          -> textContent
 *   data-i18n-html="key"     -> innerHTML (only our own constant strings)
 *   data-i18n-ph="key"       -> placeholder
 *   data-i18n-aria="key"     -> aria-label
 */
export function applyStaticI18n(root) {
  const scope = root || (typeof document !== 'undefined' ? document : null);
  if (!scope) return;
  scope.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  scope.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'));
  });
  scope.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
  });
  scope.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
  });
  if (typeof document !== 'undefined' && document.title !== undefined) {
    document.title = t('app.title');
  }
}

export const _storageKey = STORAGE_KEY;
