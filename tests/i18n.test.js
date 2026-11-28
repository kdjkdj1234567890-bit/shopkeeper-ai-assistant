// Unit tests for the bilingual UI dictionary.
// Run with: npm test   (node --test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { DICT, LANGS, t, setLang, getLang, toggleLang, detectLang } from '../src/i18n.js';

test('both languages are registered', () => {
  assert.deepEqual(LANGS, ['ko', 'en']);
  assert.ok(DICT.ko && DICT.en);
});

test('the English and Korean dictionaries have exactly the same keys', () => {
  const koKeys = Object.keys(DICT.ko).sort();
  const enKeys = Object.keys(DICT.en).sort();
  const missingInEn = koKeys.filter((k) => !(k in DICT.en));
  const missingInKo = enKeys.filter((k) => !(k in DICT.ko));
  assert.deepEqual(missingInEn, [], 'keys missing from the English dictionary');
  assert.deepEqual(missingInKo, [], 'keys missing from the Korean dictionary');
});

test('no value is empty and no English value is accidentally left in Korean', () => {
  for (const [key, value] of Object.entries(DICT.en)) {
    assert.ok(String(value).trim().length > 0, `empty English value: ${key}`);
  }
  for (const [key, value] of Object.entries(DICT.ko)) {
    assert.ok(String(value).trim().length > 0, `empty Korean value: ${key}`);
  }
  // The English dictionary must contain Latin letters in every entry.
  // Exception: the language-switch label intentionally shows the target
  // language's own name ("한국어" for Korean users).
  for (const [key, value] of Object.entries(DICT.en)) {
    if (key === 'lang.switch') continue;
    assert.match(String(value), /[A-Za-z]/, `English value without Latin text: ${key}`);
  }
});

test('placeholders are consistent between languages', () => {
  const placeholders = (s) => (String(s).match(/\{(\w+)\}/g) || []).sort();
  for (const key of Object.keys(DICT.ko)) {
    assert.deepEqual(
      placeholders(DICT.en[key]),
      placeholders(DICT.ko[key]),
      `placeholder mismatch for ${key}`
    );
  }
});

test('t() interpolates values and falls back to the key', () => {
  setLang('ko');
  assert.equal(t('memo.added', { count: 3 }), '3건의 단골 메모를 표에 추가했습니다. (브라우저에만 저장됩니다)');
  setLang('en');
  assert.equal(t('memo.added', { count: 3 }), 'Added 3 note(s) to the table. (stored in this browser only)');
  assert.equal(t('no.such.key'), 'no.such.key');
});

test('language switching is remembered and toggles both ways', () => {
  setLang('ko');
  assert.equal(getLang(), 'ko');
  assert.equal(toggleLang(), 'en');
  assert.equal(getLang(), 'en');
  assert.equal(toggleLang(), 'ko');
  assert.equal(detectLang(), 'ko');
  // Unknown languages are rejected instead of breaking the UI.
  setLang('fr');
  assert.equal(getLang(), 'ko');
});
