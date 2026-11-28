// UI wiring for 사장님 AI 비서 / Shopkeeper AI Assistant.
// Bilingual (Korean / English). Every result shows which path actually ran:
//   기기 내 AI (Gemini Nano) / 클라우드 AI (Gemini) / 데모 모드
import { initAI, isFirebaseConfigured, generate, getDeviceStatus, ensureDeviceModel, extractJson } from './ai.js';
import { buildSummaryPrompt, buildReplyPrompt, buildPromoPrompt, buildMemoPrompt } from './prompts.js';
import { demoSummarize, demoReply, demoPromo, demoMemo } from './demo.js';
import { t, getLang, toggleLang, applyStaticI18n, detectLang } from './i18n.js';

const $ = (id) => document.getElementById(id);

const SOURCE_KEY = {
  on_device: 'badge.onDevice',
  in_cloud: 'badge.cloud',
  demo: 'badge.demo',
};
const SOURCE_CLASS = {
  on_device: 'badge-device',
  in_cloud: 'badge-cloud',
  demo: 'badge-demo',
};

const MEMO_STORAGE_KEY = 'sajangnim-memos-v1';
const IDLE_BADGES = ['summary-badge', 'reply-badge', 'promo-badge', 'memo-badge'];

function setBadge(el, source) {
  const key = SOURCE_KEY[source] || SOURCE_KEY.demo;
  // Once a badge shows a real result, drop the static-i18n hook so a later
  // language switch does not overwrite it with "not run yet".
  el.removeAttribute('data-i18n');
  el.textContent = t(key);
  el.className = 'badge ' + (SOURCE_CLASS[source] || SOURCE_CLASS.demo);
}

function setLoading(btn, loading, labelKey) {
  btn.disabled = loading;
  btn.textContent = loading ? t('common.thinking') : t(labelKey);
}

function showError(el, message) {
  el.textContent = message;
  el.classList.remove('hidden');
}
function hideError(el) {
  el.classList.add('hidden');
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- Status panel ----------
async function renderStatus() {
  const fb = $('status-firebase');
  const dev = $('status-device');
  const chrome = $('status-chrome');

  fb.textContent = isFirebaseConfigured()
    ? t('status.firebaseConnected')
    : t('status.firebaseMissing');
  fb.className = isFirebaseConfigured() ? 'ok' : 'warn';

  const ua = navigator.userAgent;
  const m = ua.match(/Chrome\/(\d+)/);
  chrome.textContent = m ? t('status.chromeOk', { version: m[1] }) : t('status.chromeNo');
  chrome.className = m ? 'ok' : 'warn';

  const st = await getDeviceStatus();
  if (!st.api) {
    dev.textContent = t('status.deviceNoApi');
    dev.className = 'warn';
  } else if (st.status === 'available') {
    dev.textContent = t('status.deviceAvailable');
    dev.className = 'ok';
  } else if (st.status === 'downloading' || st.status === 'downloadable') {
    dev.textContent = t(
      st.status === 'downloading' ? 'status.deviceDownloading' : 'status.deviceDownloadable'
    );
    dev.className = 'warn';
  } else {
    dev.textContent = t('status.deviceUnavailable', { status: st.status });
    dev.className = 'warn';
  }
}

// ---------- Feature 1: 문의 요약 ----------
async function runSummary(forceCloud) {
  const lang = getLang();
  const input = $('summary-input').value.trim();
  const out = $('summary-output');
  const err = $('summary-error');
  hideError(err);
  if (!input) return showError(err, t('err.needInquiry'));
  const btn = $('summary-run');
  setLoading(btn, true, 'summary.run');
  try {
    const { text, source, error } = await generate({
      prompt: buildSummaryPrompt(input, lang),
      forceCloud,
      demoFallback: () => demoSummarize(input, lang),
    });
    setBadge($('summary-badge'), source);
    const data = extractJson(text);
    if (data && Array.isArray(data.summary)) {
      out.innerHTML =
        '<ul>' +
        data.summary.map((s) => `<li>${escapeHtml(s)}</li>`).join('') +
        '</ul>' +
        (data.urgent
          ? `<p class="urgent">${escapeHtml(
              t('urgent.prefix', { reason: data.urgent_reason || t('urgent.defaultReason') })
            )}</p>`
          : `<p class="calm">${escapeHtml(t('urgent.none'))}</p>`);
    } else {
      out.innerHTML = `<pre>${escapeHtml(text || t('err.demoOnly'))}</pre>`;
    }
    if (error) showError(err, t('err.aiFailed', { message: error }));
    $('summary-retry').classList.toggle('hidden', source === 'demo' || forceCloud);
  } finally {
    setLoading(btn, false, 'summary.run');
  }
}

// ---------- Feature 2: 답장 초안 ----------
async function runReply(forceCloud) {
  const lang = getLang();
  const input = $('reply-input').value.trim();
  const tone = $('reply-tone').value;
  const out = $('reply-output');
  const err = $('reply-error');
  hideError(err);
  if (!input) return showError(err, t('err.needInquiry'));
  const btn = $('reply-run');
  setLoading(btn, true, 'reply.run');
  try {
    const { text, source, error } = await generate({
      prompt: buildReplyPrompt(input, tone, lang),
      forceCloud,
      demoFallback: () => demoReply(input, tone, lang),
    });
    setBadge($('reply-badge'), source);
    out.innerHTML = `<p class="draft">${escapeHtml((text || t('err.aiUnavailable')).trim())}</p>`;
    if (error) showError(err, t('err.aiFailed', { message: error }));
    $('reply-retry').classList.toggle('hidden', source === 'demo' || forceCloud);
  } finally {
    setLoading(btn, false, 'reply.run');
  }
}

// ---------- Feature 3: 홍보 문구 (클라우드 전용) ----------
async function runPromo() {
  const lang = getLang();
  const info = {
    shopName: $('promo-name').value.trim() || (lang === 'en' ? 'Ondam Cafe' : '온담카페'),
    shopType: $('promo-type').value.trim() || (lang === 'en' ? 'neighbourhood cafe' : '카페'),
    specialty: $('promo-specialty').value.trim(),
    target: $('promo-target').value.trim(),
    benefit: $('promo-benefit').value.trim(),
  };
  const out = $('promo-output');
  const err = $('promo-error');
  hideError(err);
  if (!info.specialty) return showError(err, t('err.needSpecialty'));
  const btn = $('promo-run');
  setLoading(btn, true, 'promo.run');
  try {
    const { text, source, error } = await generate({
      prompt: buildPromoPrompt(info, lang),
      forceCloud: true, // 긴 창작은 클라우드 AI로
      demoFallback: () => demoPromo(info, lang),
    });
    setBadge($('promo-badge'), source);
    out.innerHTML = `<pre>${escapeHtml((text || t('err.aiUnavailable')).trim())}</pre>`;
    if (error) showError(err, t('err.aiFailed', { message: error }));
  } finally {
    setLoading(btn, false, 'promo.run');
  }
}

// ---------- Feature 4: 단골 메모 정리 ----------
function loadMemos() {
  try {
    return JSON.parse(localStorage.getItem(MEMO_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}
function saveMemos(rows) {
  localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(rows));
}
function renderMemoTable() {
  const rows = loadMemos();
  const body = $('memo-table-body');
  if (rows.length === 0) {
    body.innerHTML = `<tr><td colspan="3">${escapeHtml(t('memo.empty'))}</td></tr>`;
    return;
  }
  body.innerHTML = rows
    .map(
      (r) =>
        `<tr><td>${escapeHtml(r.name || '')}</td><td>${escapeHtml(r.note || '')}</td><td>${escapeHtml(r.next || '')}</td></tr>`
    )
    .join('');
}

async function runMemo(forceCloud) {
  const lang = getLang();
  const input = $('memo-input').value.trim();
  const out = $('memo-output');
  const err = $('memo-error');
  hideError(err);
  if (!input) return showError(err, t('err.needMemo'));
  const btn = $('memo-run');
  setLoading(btn, true, 'memo.run');
  try {
    const { text, source, error } = await generate({
      prompt: buildMemoPrompt(input, lang),
      forceCloud,
      demoFallback: () => demoMemo(input, lang),
    });
    setBadge($('memo-badge'), source);
    const data = extractJson(text);
    if (Array.isArray(data) && data.length > 0) {
      const existing = loadMemos();
      saveMemos(existing.concat(data));
      renderMemoTable();
      out.innerHTML = `<p>${escapeHtml(t('memo.added', { count: data.length }))}</p>`;
    } else {
      out.innerHTML = `<pre>${escapeHtml(text || t('err.aiUnavailable'))}</pre>`;
    }
    if (error) showError(err, t('err.aiFailed', { message: error }));
    $('memo-retry').classList.toggle('hidden', source === 'demo' || forceCloud);
  } finally {
    setLoading(btn, false, 'memo.run');
  }
}

// ---------- Sample data (fictional shop "온담카페" / "Ondam Cafe") ----------
const SAMPLES = {
  ko: {
    summary:
      '안녕하세요, 내일 오후 2시에 4명 예약하고 싶은데 자리가 있을까요? 아이가 있어서 조용한 자리면 좋겠어요. 그리고 케이크는 미리 주문할 수 있나요?',
    reply:
      '오늘 오후에 들렀는데 문이 닫혀 있었어요. 영업시간이 어떻게 되나요? 내일 다시 가려고요.',
    memo: '김민수님은 아메리카노에 샷 추가를 좋아하시고 매주 토요일 오전에 오세요. 이영희님은 딸기케이크를 좋아하시고 다음 주 생일이라고 하셨어요. 박철수님은 디카페인으로 바꿔드렸더니 좋아하셨어요.',
    promo: {
      name: '온담카페',
      type: '동네 카페',
      specialty: '흑임자 크림 라떼와 직접 구운 딸기케이크',
      target: '동네 주민, 아이와 오는 부모님',
      benefit: '조용한 좌석과 아이 의자, 천천히 머물 수 있는 분위기',
    },
  },
  en: {
    summary:
      'Hello, I would like to book a table for four tomorrow at 2pm — do you have seats? We have a small child, so a quiet table would be great. And can we order a cake in advance?',
    reply: 'I came by this afternoon and the door was closed. What are your opening hours? I would like to come back tomorrow.',
    memo: 'Minsu likes an extra shot in his americano and comes every Saturday morning. Younghee loves the strawberry cake and mentioned her birthday is next week. Chulsoo was happy when we switched him to decaf.',
    promo: {
      name: 'Ondam Cafe',
      type: 'neighbourhood cafe',
      specialty: 'black sesame cream latte and house-baked strawberry cake',
      target: 'neighbours and parents with children',
      benefit: 'quiet seats, a kids chair, and a room to stay a while',
    },
  },
};

function fillPromoSample() {
  const s = SAMPLES[getLang()] || SAMPLES.ko;
  $('promo-name').value = s.promo.name;
  $('promo-type').value = s.promo.type;
  $('promo-specialty').value = s.promo.specialty;
  $('promo-target').value = s.promo.target;
  $('promo-benefit').value = s.promo.benefit;
}

// ---------- Language ----------
function renderLanguage() {
  applyStaticI18n(document);
  document.documentElement.lang = getLang();
  // Idle badges keep their data-i18n hook; translated ones already dropped it.
  IDLE_BADGES.forEach((id) => {
    const el = $(id);
    if (el && el.hasAttribute('data-i18n')) el.textContent = t('badge.idle');
  });
  renderStatus();
  renderMemoTable();
}

// ---------- Boot ----------
document.addEventListener('DOMContentLoaded', async () => {
  detectLang();
  renderLanguage();
  await initAI();

  $('lang-toggle').addEventListener('click', () => {
    toggleLang();
    renderLanguage();
  });

  $('prepare-device').addEventListener('click', async () => {
    const btn = $('prepare-device');
    const prog = $('device-progress');
    btn.disabled = true;
    prog.classList.remove('hidden');
    prog.textContent = t('status.preparing');
    const ok = await ensureDeviceModel((p) => {
      prog.textContent = t('status.progress', { percent: Math.round(p * 100) });
    });
    // NOTE (2026-11-21 실기 검증): initializeDeviceModel() resolves even when
    // the model is UNAVAILABLE in PREFER_ON_DEVICE mode (SDK best-effort) —
    // so "ready" must be gated on the real availability check.
    const st = await getDeviceStatus();
    prog.textContent =
      ok && st.api && st.status === 'available'
        ? t('status.ready')
        : t('status.notReady', { status: st.api ? st.status : 'no Prompt API' });
    btn.disabled = false;
    renderStatus();
  });

  $('summary-run').addEventListener('click', () => runSummary(false));
  $('summary-retry').addEventListener('click', () => runSummary(true));
  $('summary-sample').addEventListener('click', () => {
    $('summary-input').value = (SAMPLES[getLang()] || SAMPLES.ko).summary;
  });

  $('reply-run').addEventListener('click', () => runReply(false));
  $('reply-retry').addEventListener('click', () => runReply(true));
  $('reply-sample').addEventListener('click', () => {
    $('reply-input').value = (SAMPLES[getLang()] || SAMPLES.ko).reply;
  });

  $('promo-run').addEventListener('click', runPromo);
  $('promo-sample').addEventListener('click', fillPromoSample);

  $('memo-run').addEventListener('click', () => runMemo(false));
  $('memo-retry').addEventListener('click', () => runMemo(true));
  $('memo-sample').addEventListener('click', () => {
    $('memo-input').value = (SAMPLES[getLang()] || SAMPLES.ko).memo;
  });
  $('memo-clear').addEventListener('click', () => {
    saveMemos([]);
    renderMemoTable();
    $('memo-output').innerHTML = `<p>${escapeHtml(t('memo.cleared'))}</p>`;
  });
});
