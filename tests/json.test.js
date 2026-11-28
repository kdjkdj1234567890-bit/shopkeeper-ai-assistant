// Unit tests for JSON extraction from model output.
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractJson } from '../src/json.js';

test('extracts a JSON object surrounded by prose', () => {
  const text = 'Sure, here you go:\n{"summary": ["a", "b", "c"], "urgent": false}\nHope it helps.';
  assert.deepEqual(extractJson(text), { summary: ['a', 'b', 'c'], urgent: false });
});

test('extracts a JSON array surrounded by prose', () => {
  const text = 'Result:\n[{"name": "A", "note": "n", "next": "x"}]\nDone.';
  assert.deepEqual(extractJson(text), [{ name: 'A', note: 'n', next: 'x' }]);
});

test('picks whichever structure starts first', () => {
  const text = '{"a": [1, 2]}';
  assert.deepEqual(extractJson(text), { a: [1, 2] });
});

test('returns null for text without JSON', () => {
  assert.equal(extractJson('just a sentence'), null);
  assert.equal(extractJson(''), null);
  assert.equal(extractJson(null), null);
});

test('returns null for malformed JSON instead of throwing', () => {
  assert.equal(extractJson('{"summary": [oops}'), null);
});
