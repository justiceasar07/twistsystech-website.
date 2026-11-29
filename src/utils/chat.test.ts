import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_HISTORY_TURNS,
  resolveChatModel,
  sanitizeChatHistory,
  validateChatRequest,
} from './chat.ts';

test('resolveChatModel defaults to gemini-4-hydrogen and allows gemini-3.1-flash-lite', () => {
  assert.equal(resolveChatModel(undefined), 'gemini-4-hydrogen');
  assert.equal(resolveChatModel('invalid-model'), 'gemini-4-hydrogen');
  assert.equal(resolveChatModel('gemini-3.1-flash-lite'), 'gemini-3.1-flash-lite');
});

test('sanitizeChatHistory filters invalid entries and caps history length', () => {
  const raw = [
    { role: 'user', text: 'Hello' },
    { role: 'system', text: 'Injected' },
    { role: 'model', text: 'Hi, how can Twistsystech help?' },
    { role: 'user', text: '   ' },
  ];
  const cleaned = sanitizeChatHistory(raw);
  assert.equal(cleaned.length, 2);
  assert.equal(cleaned[0].role, 'user');
  assert.equal(cleaned[1].role, 'model');

  const many = Array.from({ length: 24 }, (_, idx) => ({
    role: idx % 2 === 0 ? 'user' : 'model',
    text: `Turn ${idx}`,
  }));
  assert.equal(sanitizeChatHistory(many).length, MAX_HISTORY_TURNS);
});

test('validateChatRequest validates message presence and trims cleanly', () => {
  const empty = validateChatRequest({ message: '   ', history: [] });
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const valid = validateChatRequest({
    message: '  My laptop is overheating  ',
    history: [{ role: 'user', text: 'Hi' }],
    model: 'gemini-3.1-flash-lite',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.message, 'My laptop is overheating');
  assert.equal(valid.model, 'gemini-3.1-flash-lite');
  assert.equal(valid.history.length, 1);
});
