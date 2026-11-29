import type { ContactFormPayload } from '../types/content.ts';

export const ALLOWED_SERVICE_OPTIONS = [
  'IT Support',
  'Computer & Laptop Repair',
  'Networking',
  'Software Installation',
  'Hardware Installation',
  'Business IT Solutions',
  'Cybersecurity',
  'CCTV & Smart Technology',
  'Other',
] as const;

export const ALLOWED_CLIENT_TYPES = ['Individual', 'Business'] as const;

export const ALLOWED_CONTACT_METHODS = ['WhatsApp', 'Phone Call', 'Email'] as const;

export const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024; // 4 MB

export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export type ValidationErrors = Partial<Record<keyof ContactFormPayload | 'form', string>>;

export interface ValidationResult {
  valid: boolean;
  errors: ValidationErrors;
  isSpamHoneypot: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (!/^[+\d\s().-]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function validateEnquiryPayload(payload: ContactFormPayload): ValidationResult {
  const errors: ValidationErrors = {};

  if (payload.website && payload.website.trim().length > 0) {
    return {
      valid: false,
      errors: { form: 'Submission rejected.' },
      isSpamHoneypot: true,
    };
  }

  if (!payload.fullName || payload.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  } else if (payload.fullName.trim().length > 120) {
    errors.fullName = 'Full name must be 120 characters or fewer.';
  }

  if (!isValidPhoneNumber(payload.phoneNumber || '')) {
    errors.phoneNumber = 'Please provide a valid phone or WhatsApp number (7–15 digits).';
  }

  if (!payload.emailAddress || !EMAIL_PATTERN.test(payload.emailAddress.trim())) {
    errors.emailAddress = 'Please enter a valid email address.';
  }

  if (
    !payload.serviceRequired ||
    !ALLOWED_SERVICE_OPTIONS.includes(payload.serviceRequired as (typeof ALLOWED_SERVICE_OPTIONS)[number])
  ) {
    errors.serviceRequired = 'Please select the IT service you need.';
  }

  if (!ALLOWED_CLIENT_TYPES.includes(payload.clientType)) {
    errors.clientType = 'Please select Individual or Business.';
  }

  if (!payload.location || payload.location.trim().length < 2) {
    errors.location = 'Please provide your city, area, or town in Ghana.';
  } else if (payload.location.trim().length > 120) {
    errors.location = 'Location must be 120 characters or fewer.';
  }

  if (!ALLOWED_CONTACT_METHODS.includes(payload.preferredContactMethod)) {
    errors.preferredContactMethod = 'Please choose a preferred contact method.';
  }

  const desc = (payload.description || '').trim();
  if (desc.length < 15) {
    errors.description = 'Please describe your issue or requirement in at least 15 characters.';
  } else if (desc.length > 2000) {
    errors.description = 'Description must be 2,000 characters or fewer.';
  }

  if (payload.attachment) {
    const { sizeBytes, mimeType, fileName } = payload.attachment;
    if (sizeBytes > MAX_ATTACHMENT_BYTES) {
      errors.attachment = 'Attachment must be 4 MB or smaller.';
    } else if (
      !ALLOWED_ATTACHMENT_MIME_TYPES.includes(
        mimeType as (typeof ALLOWED_ATTACHMENT_MIME_TYPES)[number],
      )
    ) {
      errors.attachment = 'Allowed file types: PNG, JPG, WEBP, PDF, TXT, or DOCX.';
    } else if (!fileName || fileName.length > 180) {
      errors.attachment = 'Invalid attachment filename.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    isSpamHoneypot: false,
  };
}
