export const SAFE_ATTACHMENT_MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const ALLOWED_SAFE_MIMES = new Set<string>(Object.values(SAFE_ATTACHMENT_MIME_BY_EXT));

export function sanitizeAttachmentFilename(fileName: string): string {
  const segments = (fileName || '').trim().split(/[/\\]+/);
  const base = segments[segments.length - 1] || '';
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  if (!cleaned || cleaned === '.' || cleaned === '..') {
    return 'attachment';
  }
  return cleaned;
}

function extractExtension(fileName: string): string {
  const clean = sanitizeAttachmentFilename(fileName);
  const dotIdx = clean.lastIndexOf('.');
  if (dotIdx <= 0) return '';
  return clean.slice(dotIdx).toLowerCase();
}

export function resolveSafeAttachmentMimeType(
  storedMime?: string,
  fileName?: string,
): string {
  const normalizedMime = (storedMime || '').trim().toLowerCase().split(';')[0];
  if (ALLOWED_SAFE_MIMES.has(normalizedMime)) {
    return normalizedMime;
  }
  const ext = extractExtension(fileName || '');
  if (ext && SAFE_ATTACHMENT_MIME_BY_EXT[ext]) {
    return SAFE_ATTACHMENT_MIME_BY_EXT[ext];
  }
  return 'application/octet-stream';
}

export type AttachmentPreviewKind = 'image' | 'pdf' | 'text' | 'download';

export function getAttachmentPreviewKind(
  mimeType?: string,
  fileName?: string,
): AttachmentPreviewKind {
  const safeMime = resolveSafeAttachmentMimeType(mimeType, fileName);
  if (safeMime === 'image/png' || safeMime === 'image/jpeg' || safeMime === 'image/webp') {
    return 'image';
  }
  if (safeMime === 'application/pdf') {
    return 'pdf';
  }
  if (safeMime === 'text/plain') {
    return 'text';
  }
  return 'download';
}
