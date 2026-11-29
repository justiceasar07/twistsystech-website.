import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidPhoneNumber, validateEnquiryPayload } from './validation.ts';
import type { ContactFormPayload } from '../types/content.ts';

function createValidPayload(): ContactFormPayload {
  return {
    fullName: 'Kwame Mensah',
    phoneNumber: '+233 24 000 1234',
    emailAddress: 'kwame.mensah@example.com',
    serviceRequired: 'Networking',
    clientType: 'Business',
    location: 'Accra, East Legon',
    preferredContactMethod: 'WhatsApp',
    description: 'We need structured Ethernet cabling and Wi-Fi coverage across a two-floor office.',
    website: '',
  };
}

test('isValidPhoneNumber validates Ghana and international numbers cleanly', () => {
  assert.equal(isValidPhoneNumber('+233 24 555 0101'), true);
  assert.equal(isValidPhoneNumber('0245550101'), true);
  assert.equal(isValidPhoneNumber('12345'), false);
  assert.equal(isValidPhoneNumber('abc-def-ghij'), false);
});

test('validateEnquiryPayload passes on valid payload', () => {
  const result = validateEnquiryPayload(createValidPayload());
  assert.equal(result.valid, true);
  assert.equal(result.isSpamHoneypot, false);
  assert.deepEqual(result.errors, {});
});

test('validateEnquiryPayload catches missing fields and invalid email', () => {
  const bad = createValidPayload();
  bad.fullName = 'A';
  bad.emailAddress = 'not-an-email';
  bad.description = 'Too short';

  const result = validateEnquiryPayload(bad);
  assert.equal(result.valid, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.emailAddress);
  assert.ok(result.errors.description);
});

test('validateEnquiryPayload rejects honeypot spam submissions', () => {
  const spam = createValidPayload();
  spam.website = 'https://spam-bot.example';

  const result = validateEnquiryPayload(spam);
  assert.equal(result.valid, false);
  assert.equal(result.isSpamHoneypot, true);
});
