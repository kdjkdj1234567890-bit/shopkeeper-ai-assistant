// Unit tests for the prompt builders: the requested output language must follow
// the UI language, and the prompts must keep the anti-fabrication rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSummaryPrompt,
  buildReplyPrompt,
  buildPromoPrompt,
  buildMemoPrompt,
} from '../src/prompts.js';

test('summary prompt asks for Korean output by default', () => {
  const p = buildSummaryPrompt('내일 예약 되나요?');
  assert.match(p, /Korean/);
  assert.match(p, /내일 예약 되나요\?/);
  assert.match(p, /valid JSON/);
  assert.match(p, /"summary"/);
});

test('summary prompt asks for English output when the UI is English', () => {
  const p = buildSummaryPrompt('Can I book a table tomorrow?', 'en');
  assert.match(p, /English/);
  assert.doesNotMatch(p, /Korean/);
});

test('reply prompt carries the tone and forbids invented promises', () => {
  const p = buildReplyPrompt('문이 닫혀 있었어요', 'formal', 'ko');
  assert.match(p, /formal/);
  assert.match(p, /Korean/);
  assert.match(p, /do not invent/i);
});

test('promo prompt switches language and keeps the no-false-claims rule', () => {
  const info = {
    shopName: 'Ondam Cafe',
    shopType: 'cafe',
    specialty: 'sesame latte',
    target: 'neighbours',
    benefit: 'quiet seats',
  };
  const en = buildPromoPrompt(info, 'en');
  assert.match(en, /in English/);
  assert.match(en, /no false claims/i);
  const ko = buildPromoPrompt(info, 'ko');
  assert.match(ko, /in Korean/);
});

test('memo prompt localises the fallback customer name', () => {
  assert.match(buildMemoPrompt('김민수님 샷 추가', 'ko'), /단골 손님/);
  assert.match(buildMemoPrompt('Minsu likes extra shots', 'en'), /Regular customer/);
  assert.match(buildMemoPrompt('Minsu likes extra shots', 'en'), /English/);
});

test('an unknown tone falls back to the warm tone instead of breaking', () => {
  const p = buildReplyPrompt('문의', 'nonsense', 'ko');
  assert.match(p, /warm and friendly/);
});
