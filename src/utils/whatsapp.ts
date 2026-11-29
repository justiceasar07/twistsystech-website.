export type WhatsAppServiceKey =
  | 'general'
  | 'it-support'
  | 'computer-repair'
  | 'networking'
  | 'software-installation'
  | 'hardware-upgrades'
  | 'business-it'
  | 'cybersecurity'
  | 'cctv-smart';

export const WHATSAPP_SERVICE_MESSAGES: Record<WhatsAppServiceKey, string> = {
  general: 'Hello Twistsystech, I would like to enquire about your IT services.',
  'it-support': 'Hello Twistsystech, I need IT support. Please assist me.',
  'computer-repair':
    'Hello Twistsystech, I need assistance with my computer or laptop repair.',
  networking:
    'Hello Twistsystech, I need help with networking or Wi-Fi installation.',
  'software-installation':
    'Hello Twistsystech, I need assistance with software or operating system installation.',
  'hardware-upgrades':
    'Hello Twistsystech, I would like to enquire about hardware installation or upgrades.',
  'business-it':
    'Hello Twistsystech, I would like to enquire about IT solutions for my business.',
  cybersecurity:
    'Hello Twistsystech, I need guidance on cybersecurity and device protection.',
  'cctv-smart':
    'Hello Twistsystech, I would like to enquire about CCTV or smart technology installation.',
};

export interface WhatsAppLinkResult {
  configured: boolean;
  sanitizedDigits: string;
  displayNumber: string;
  message: string;
  url: string;
}

export function sanitizeWhatsAppNumber(rawNumber: string): string {
  const trimmed = rawNumber.trim();
  if (!trimmed || trimmed.includes('[') || trimmed.toLowerCase().includes('insert')) {
    return '';
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 8 || digitsOnly.length > 15) {
    return '';
  }
  return digitsOnly;
}

export function mapServiceLabelToKey(serviceLabel?: string): WhatsAppServiceKey {
  if (!serviceLabel) return 'general';
  const normalized = serviceLabel.toLowerCase();
  if (normalized.includes('repair') || normalized.includes('laptop')) {
    return 'computer-repair';
  }
  if (normalized.includes('network') || normalized.includes('wi-fi') || normalized.includes('wifi')) {
    return 'networking';
  }
  if (normalized.includes('business')) {
    return 'business-it';
  }
  if (normalized.includes('software') || normalized.includes('operating')) {
    return 'software-installation';
  }
  if (normalized.includes('hardware') || normalized.includes('upgrade')) {
    return 'hardware-upgrades';
  }
  if (normalized.includes('cyber') || normalized.includes('security')) {
    return 'cybersecurity';
  }
  if (normalized.includes('cctv') || normalized.includes('smart')) {
    return 'cctv-smart';
  }
  if (normalized.includes('support') || normalized.includes('consult')) {
    return 'it-support';
  }
  return 'general';
}

export function buildWhatsAppLink(
  rawNumber: string,
  serviceKey: WhatsAppServiceKey = 'general',
  customNote?: string,
): WhatsAppLinkResult {
  const sanitizedDigits = sanitizeWhatsAppNumber(rawNumber);
  const baseMessage = WHATSAPP_SERVICE_MESSAGES[serviceKey] || WHATSAPP_SERVICE_MESSAGES.general;
  const fullMessage = customNote?.trim()
    ? `${baseMessage}\n\nDetails: ${customNote.trim()}`
    : baseMessage;
  const encodedMessage = encodeURIComponent(fullMessage);

  if (!sanitizedDigits) {
    return {
      configured: false,
      sanitizedDigits: '',
      displayNumber: rawNumber.trim() || '[INSERT BUSINESS WHATSAPP NUMBER]',
      message: fullMessage,
      url: `https://wa.me/?text=${encodedMessage}`,
    };
  }

  return {
    configured: true,
    sanitizedDigits,
    displayNumber: `+${sanitizedDigits}`,
    message: fullMessage,
    url: `https://wa.me/${sanitizedDigits}?text=${encodedMessage}`,
  };
}
