// UI wiring for 사장님 AI 비서 (Shopkeeper AI Assistant).
// Korean UI. Every result shows which path actually ran:
//   기기 내 AI (Gemini Nano) / 클라우드 AI (Gemini) / 데모 모드
import { initAI, isFirebaseConfigured, generate, getDeviceStatus, ensureDeviceModel, extractJson } from './ai.js';
import { buildSummaryPrompt, buildReplyPrompt, buildPromoPrompt, buildMemoPrompt } from './prompts.js';
import { demoSummarize, demoReply, demoPromo, demoMemo } from './demo.js';

const $ = (id) => document.getElementById(id);

const SOURCE_LABEL = {
  on_device: { text: '기기 내 AI · Gemini Nano', cls: 'badge-device' },
  in_cloud: { text: '클라우드 AI · Gemini', cls: 'badge-cloud' },
  demo: { text: '데모 모드 · AI 미연결', cls: 'badge-demo' },
};

const MEMO_STORAGE_KEY = 'sajangnim-memos-v1';

function setBadge(el, source) {
  const info = SOURCE_LABEL[source] || SOURCE_LABEL.demo;
  el.textContent = info.text;
  el.className = 'badge ' + info.cls;
}

function setLoading(btn, loading, label) {
  btn.disabled = loading;
  btn.textContent = loading ? '생각 중…' : label;
}

function showError(el, message) {
  el.textContent = message;
  el.classList.remove('hidden');
}
function hideError(el) {
  el.classList.add('hidden');
}

// ---------- Status panel ----------
async function renderStatus() {
  const fb = $('status-firebase');
  const dev = $('status-device');
  const chrome = $('status-chrome');

  fb.textContent = isFirebaseConfigured()
    ? 'Firebase 연결됨 (AI Logic)'
    : 'Firebase 미설정 — 데모 모드로 동작';
  fb.className = isFirebaseConfigured() ? 'ok' : 'warn';

  const ua = navigator.userAgent;
  const m = ua.match(/Chrome\/(\d+)/);
  chrome.textContent = m ? `Chrome ${m[1]} (데스크톱)` : 'Chrome이 아님 — 기기 내 AI 불가';
  chrome.className = m ? 'ok' : 'warn';

  const st = await getDeviceStatus();
  if (!st.api) {
    dev.textContent = 'Prompt API 없음 — 클라우드 AI로 동작';
    dev.className = 'warn';
  } else if (st.status === 'available') {
    dev.textContent = '기기 내 AI 사용 가능 (모델 다운로드됨)';
    dev.className = 'ok';
  } else if (st.status === 'downloading' || st.status === 'downloadable') {
    dev.textContent = `기기 내 AI 모델 ${st.status === 'downloading' ? '다운로드 중' : '다운로드 가능'} — "기기 내 AI 준비하기"를 눌러주세요`;
    dev.className = 'warn';
  } else {
    dev.textContent = `기기 내 AI 사용 불가 (${st.status}) — 클라우드 AI로 동작`;
    dev.className = 'warn';
  }
}

// ---------- Feature 1: 문의 요약 ----------
async function runSummary(forceCloud) {
  const input = $('summary-input').value.trim();
  const out = $('summary-output');
  const err = $('summary-error');
  hideError(err);
  if (!input) return showError(err, '문의 내용을 붙여넣어 주세요.');
  const btn = $('summary-run');
  setLoading(btn, true, '요약하기');
  try {
    const { text, source, error } = await generate({
      prompt: buildSummaryPrompt(input),
      forceCloud,
      demoFallback: () => demoSummarize(input),
    });
    setBadge($('summary-badge'), source);
    const data = extractJson(text);
    if (data && Array.isArray(data.summary)) {
      out.innerHTML =
        '<ul>' +
        data.summary.map((s) => `<li>${escapeHtml(String(s))}</li>`).join('') +
        '</ul>' +
        (data.urgent
          ? `<p class="urgent">⚠ 급한 일: ${escapeHtml(String(data.urgent_reason || '오늘 처리 필요'))}</p>`
          : '<p class="calm">급한 일 없음 — 천천히 답장해도 됩니다.</p>');
    } else {
      out.innerHTML = `<pre>${escapeHtml(text)}</pre>`;
    }
    if (error) showError(err, 'AI 호출 실패로 데모 결과를 보여줍니다: ' + error);
    $('summary-retry').classList.toggle('hidden', source === 'demo' || forceCloud);
  } finally {
    setLoading(btn, false, '요약하기');
  }
}

// ---------- Feature 2: 답장 초안 ----------
async function runReply(forceCloud) {
  const input = $('reply-input').value.trim();
  const tone = $('reply-tone').value;
  const out = $('reply-output');
  const err = $('reply-error');
  hideError(err);
  if (!input) return showError(err, '문의 내용을 붙여넣어 주세요.');
  const btn = $('reply-run');
  setLoading(btn, true, '초안 만들기');
  try {
    const { text, source, error } = await generate({
      prompt: buildReplyPrompt(input, tone),
      forceCloud,
      demoFallback: () => demoReply(input, tone),
    });
    setBadge($('reply-badge'), source);
    out.innerHTML = `<p class="draft">${escapeHtml(text.trim())}</p>`;
    if (error) showError(err, 'AI 호출 실패로 데모 결과를 보여줍니다: ' + error);
    $('reply-retry').classList.toggle('hidden', source === 'demo' || forceCloud);
  } finally {
    setLoading(btn, false, '초안 만들기');
  }
}

// ---------- Feature 3: 홍보 문구 (클라우드 전용) ----------
async function runPromo() {
  const info = {
    shopName: $('promo-name').value.trim() || '온담카페',
    shopType: $('promo-type').value.trim() || '카페',
    specialty: $('promo-specialty').value.trim(),
    target: $('promo-target').value.trim(),
    benefit: $('promo-benefit').value.trim(),
  };
  const out = $('promo-output');
  const err = $('promo-error');
  hideError(err);
  if (!info.specialty) return showError(err, '대표 메뉴·특기를 입력해 주세요.');
  const btn = $('promo-run');
  setLoading(btn, true, '문구 만들기');
  try {
    const { text, source, error } = await generate({
      prompt: buildPromoPrompt(info),
      forceCloud: true, // 긴 창작은 클라우드 AI로
      demoFallback: () => demoPromo(info),
    });
    setBadge($('promo-badge'), source);
    out.innerHTML = `<pre>${escapeHtml(text.trim())}</pre>`;
    if (error) showError(err, 'AI 호출 실패로 데모 결과를 보여줍니다: ' + error);
  } finally {
    setLoading(btn, false, '문구 만들기');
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
    body.innerHTML = '<tr><td colspan="3">저장된 단골 메모가 없습니다. 위에서 메모를 정리해 보세요.</td></tr>';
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
  const input = $('memo-input').value.trim();
  const out = $('memo-output');
  const err = $('memo-error');
  hideError(err);
  if (!input) return showError(err, '단골 메모를 입력해 주세요.');
  const btn = $('memo-run');
  setLoading(btn, true, '표로 정리하기');
  try {
    const { text, source, error } = await generate({
      prompt: buildMemoPrompt(input),
      forceCloud,
      demoFallback: () => demoMemo(input),
    });
    setBadge($('memo-badge'), source);
    const data = extractJson(text);
    if (Array.isArray(data) && data.length > 0) {
      const existing = loadMemos();
      saveMemos(existing.concat(data));
      renderMemoTable();
      out.innerHTML = `<p>${data.length}건의 단골 메모를 표에 추가했습니다. (브라우저에만 저장됩니다)</p>`;
    } else {
      out.innerHTML = `<pre>${escapeHtml(text)}</pre>`;
    }
    if (error) showError(err, 'AI 호출 실패로 데모 결과를 보여줍니다: ' + error);
    $('memo-retry').classList.toggle('hidden', source === 'demo' || forceCloud);
  } finally {
    setLoading(btn, false, '표로 정리하기');
  }
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ---------- Sample data (fictional shop "온담카페") ----------
const SAMPLES = {
  summary: `안녕하세요, 내일 오후 2시에 4명 예약하고 싶은데 자리가 있을까요? 아이가 있어서 조용한 자리면 좋겠어요. 그리고 케이크는 미리 주문할 수 있나요?`,
  reply: `오늘 오후에 들렀는데 문이 닫혀 있었어요. 영업시간이 어떻게 되나요? 내일 다시 가려고요.`,
  memo: `김민수님은 아메리카노에 샷 추가를 좋아하시고 매주 토요일 오전에 오세요. 이영희님은 딸기케이크를 좋아하시고 다음 주 생일이라고 하셨어요. 박철수님은 디카페인으로 바꿔드렸더니 좋아하셨어요.`,
};

// ---------- Boot ----------
document.addEventListener('DOMContentLoaded', async () => {
  await initAI();
  renderStatus();
  renderMemoTable();

  $('prepare-device').addEventListener('click', async () => {
    const btn = $('prepare-device');
    const prog = $('device-progress');
    btn.disabled = true;
    prog.classList.remove('hidden');
    prog.textContent = '기기 내 AI 모델 준비 중… (첫 실행 시 다운로드가 몇 분 걸릴 수 있습니다)';
    const ok = await ensureDeviceModel((p) => {
      prog.textContent = `기기 내 AI 모델 다운로드 중… ${Math.round(p * 100)}%`;
    });
    // NOTE (2026-11-21 실기 검증): initializeDeviceModel() resolves even when
    // the model is UNAVAILABLE in PREFER_ON_DEVICE mode (SDK best-effort) —
    // so "준비 완료" must be gated on the real availability check, not on the
    // init call alone. Previously this always printed "준비 완료".
    const st = await getDeviceStatus();
    prog.textContent =
      ok && st.api && st.status === 'available'
        ? '준비 완료 — 이제 기기 내 AI로 빠르게 처리합니다.'
        : `기기 내 AI를 사용할 수 없습니다 (${st.api ? st.status : 'Prompt API 없음'}) — 클라우드 AI로 동작합니다. 데스크톱 Chrome 설정에서 On-device AI를 켜고 다시 시도해 보세요.`;
    btn.disabled = false;
    renderStatus();
  });

  $('summary-run').addEventListener('click', () => runSummary(false));
  $('summary-retry').addEventListener('click', () => runSummary(true));
  $('summary-sample').addEventListener('click', () => {
    $('summary-input').value = SAMPLES.summary;
  });

  $('reply-run').addEventListener('click', () => runReply(false));
  $('reply-retry').addEventListener('click', () => runReply(true));
  $('reply-sample').addEventListener('click', () => {
    $('reply-input').value = SAMPLES.reply;
  });

  $('promo-run').addEventListener('click', runPromo);
  $('promo-sample').addEventListener('click', () => {
    $('promo-name').value = '온담카페';
    $('promo-type').value = '동네 카페';
    $('promo-specialty').value = '흑임자 크림 라떼와 직접 구운 딸기케이크';
    $('promo-target').value = '동네 주민, 아이와 오는 부모님';
    $('promo-benefit').value = '조용한 좌석과 아이 의자, 천천히 머물 수 있는 분위기';
  });

  $('memo-run').addEventListener('click', () => runMemo(false));
  $('memo-retry').addEventListener('click', () => runMemo(true));
  $('memo-sample').addEventListener('click', () => {
    $('memo-input').value = SAMPLES.memo;
  });
  $('memo-clear').addEventListener('click', () => {
    saveMemos([]);
    renderMemoTable();
    $('memo-output').innerHTML = '<p>저장된 메모를 모두 지웠습니다.</p>';
  });
});
