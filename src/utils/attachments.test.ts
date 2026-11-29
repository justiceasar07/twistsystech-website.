import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAttachmentPreviewKind,
  resolveSafeAttachmentMimeType,
  sanitizeAttachmentFilename,
} from './attachments.ts';

test('sanitizeAttachmentFilename strips traversal and unsafe characters', () => {
  assert.equal(sanitizeAttachmentFilename('../../etc/passwd'), 'passwd');
  assert.equal(sanitizeAttachmentFilename('my screenshot (1).png'), 'my_screenshot__1_.png');
  assert.equal(sanitizeAttachmentFilename('..'), 'attachment');
});

test('resolveSafeAttachmentMimeType only allows safe document/image types', () => {
  assert.equal(resolveSafeAttachmentMimeType('image/png', 'pic.png'), 'image/png');
  assert.equal(resolveSafeAttachmentMimeType(undefined, 'report.PDF'), 'application/pdf');
  assert.equal(resolveSafeAttachmentMimeType('text/html', 'evil.html'), 'application/octet-stream');
  assert.equal(resolveSafeAttachmentMimeType('image/svg+xml', 'xss.svg'), 'application/octet-stream');
});

test('getAttachmentPreviewKind identifies image, pdf, text, and download-only files', () => {
  assert.equal(getAttachmentPreviewKind('image/jpeg', 'photo.jpg'), 'image');
  assert.equal(getAttachmentPreviewKind('application/pdf', 'quote.pdf'), 'pdf');
  assert.equal(getAttachmentPreviewKind('text/plain', 'log.txt'), 'text');
  assert.equal(
    getAttachmentPreviewKind(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'spec.docx',
    ),
    'download',
  );
});
