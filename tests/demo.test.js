// Unit tests for the demo-mode fallbacks: they must always return the expected
// shape in both languages, and every result must stay clearly labelled as demo
// by the caller (the badge), never as AI output.
import test from 'node:test';
import assert from 'node:assert/strict';
import { demoSummarize, demoReply, demoPromo, demoMemo } from '../src/demo.js';

test('demo summary always has three lines and a boolean urgency flag', () => {
  const data = JSON.parse(demoSummarize('내일 예약 되나요? 케이크도 주문할 수 있나요?'));
  assert.equal(data.summary.length, 3);
  assert.equal(typeof data.urgent, 'boolean');
});

test('demo summary flags urgent wording in Korean and English', () => {
  assert.equal(JSON.parse(demoSummarize('환불해 주세요')).urgent, true);
  assert.equal(JSON.parse(demoSummarize('I would like a refund', 'en')).urgent, true);
  assert.equal(JSON.parse(demoSummarize('조용한 자리 부탁드려요')).urgent, false);
  assert.equal(JSON.parse(demoSummarize('A quiet table please', 'en')).urgent, false);
});

test('demo reply uses the requested tone in the requested language', () => {
  assert.match(demoReply('문이 닫혀 있었어요', 'concise', 'ko'), /문의 확인했습니다/);
  assert.match(demoReply('The door was closed', 'concise', 'en'), /thanks for your message/);
});

test('demo promo returns three numbered messages', () => {
  const info = { shopName: '온담카페', shopType: '카페', specialty: '흑임자 라떼' };
  const ko = demoPromo(info, 'ko').split('\n');
  assert.equal(ko.length, 3);
  assert.ok(ko[0].startsWith('1.'));
  const en = demoPromo(info, 'en').split('\n');
  assert.equal(en.length, 3);
  assert.ok(en[2].startsWith('3.'));
});

test('demo memo returns a JSON array with the expected columns', () => {
  const rows = JSON.parse(demoMemo('김민수님은 샷 추가를 좋아하세요. 이영희님은 케이크를 좋아하세요.'));
  assert.ok(Array.isArray(rows));
  assert.equal(rows.length, 2);
  for (const row of rows) {
    assert.deepEqual(Object.keys(row).sort(), ['name', 'next', 'note']);
  }
  const en = JSON.parse(demoMemo('Minsu likes extra shots.', 'en'));
  assert.equal(en[0].name, 'Regular customer');
});
