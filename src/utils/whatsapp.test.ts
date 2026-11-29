import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppLink,
  mapServiceLabelToKey,
  sanitizeWhatsAppNumber,
} from './whatsapp.ts';

test('sanitizeWhatsAppNumber rejects placeholders and strips non-digits for valid numbers', () => {
  assert.equal(sanitizeWhatsAppNumber('[INSERT BUSINESS WHATSAPP NUMBER INCLUDING COUNTRY CODE]'), '');
  assert.equal(sanitizeWhatsAppNumber('+233 24 555 0192'), '233245550192');
  assert.equal(sanitizeWhatsAppNumber('123'), '');
});

test('mapServiceLabelToKey maps service titles accurately', () => {
  assert.equal(mapServiceLabelToKey('Computer & Laptop Repair'), 'computer-repair');
  assert.equal(mapServiceLabelToKey('Networking Solutions'), 'networking');
  assert.equal(mapServiceLabelToKey('Business IT Solutions'), 'business-it');
  assert.equal(mapServiceLabelToKey('IT Support & Consulting'), 'it-support');
  assert.equal(mapServiceLabelToKey('Other'), 'general');
});

test('buildWhatsAppLink builds configured and unconfigured WhatsApp links with encoded service text', () => {
  const configured = buildWhatsAppLink('+233 20 123 4567', 'networking');
  assert.equal(configured.configured, true);
  assert.equal(configured.sanitizedDigits, '233201234567');
  assert.ok(configured.url.startsWith('https://wa.me/233201234567?text='));
  assert.ok(
    decodeURIComponent(configured.url).includes(
      'I need help with networking or Wi-Fi installation.',
    ),
  );

  const placeholder = buildWhatsAppLink('[INSERT BUSINESS WHATSAPP NUMBER]', 'computer-repair');
  assert.equal(placeholder.configured, false);
  assert.ok(placeholder.url.startsWith('https://wa.me/?text='));
  assert.ok(
    decodeURIComponent(placeholder.url).includes('computer or laptop repair'),
  );
});
