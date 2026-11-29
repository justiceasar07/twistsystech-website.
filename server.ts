import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { DEFAULT_SITE_CONTENT } from './src/data/defaultContent.ts';
import { validateChatRequest } from './src/utils/chat.ts';
import {
  resolveSafeAttachmentMimeType,
  sanitizeAttachmentFilename,
} from './src/utils/attachments.ts';
import { validateEnquiryPayload } from './src/utils/validation.ts';
import type {
  ContactFormPayload,
  EnquiryRecord,
  EnquiryStatus,
  SiteContentBundle,
} from './src/types/content.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const CONTENT_FILE = path.resolve(DATA_DIR, 'site-content.json');
const ENQUIRIES_FILE = path.resolve(DATA_DIR, 'enquiries.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

function ensureStorageDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown): void {
  ensureStorageDirs();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function loadContentBundle(): SiteContentBundle {
  const saved = readJsonFile<Partial<SiteContentBundle> | null>(CONTENT_FILE, null);
  if (!saved) {
    return structuredClone(DEFAULT_SITE_CONTENT);
  }
  return {
    config: { ...DEFAULT_SITE_CONTENT.config, ...(saved.config ?? {}) },
    services: Array.isArray(saved.services) ? saved.services : DEFAULT_SITE_CONTENT.services,
    whyChoose: Array.isArray(saved.whyChoose) ? saved.whyChoose : DEFAULT_SITE_CONTENT.whyChoose,
    processSteps: Array.isArray(saved.processSteps)
      ? saved.processSteps
      : DEFAULT_SITE_CONTENT.processSteps,
    projects: Array.isArray(saved.projects) ? saved.projects : DEFAULT_SITE_CONTENT.projects,
    testimonials: Array.isArray(saved.testimonials)
      ? saved.testimonials
      : DEFAULT_SITE_CONTENT.testimonials,
    faqs: Array.isArray(saved.faqs) ? saved.faqs : DEFAULT_SITE_CONTENT.faqs,
  };
}

function getPublicContentBundle(bundle: SiteContentBundle): SiteContentBundle {
  const publicServices = bundle.services.filter((service) => {
    if (!service.enabled) return false;
    if (service.slug === 'cctv-smart' && !bundle.config.enableCctvService) {
      return false;
    }
    return true;
  });

  const publicTestimonials = bundle.config.showTestimonials
    ? bundle.testimonials.filter((item) => item.published && !item.isSample)
    : [];

  return {
    ...bundle,
    services: publicServices,
    testimonials: publicTestimonials,
  };
}

interface AdminAuthRecord {
  salt: string;
  passwordHash: string;
  claimedAt: string;
}

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyPasswordHash(password: string, saltHex: string, expectedHex: string): boolean {
  const computed = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

function getAdminStatus(): { setupRequired: boolean; usesEnvPasscode: boolean } {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode.length > 0) {
    return { setupRequired: false, usesEnvPasscode: true };
  }
  const savedAuth = readJsonFile<AdminAuthRecord | null>(ADMIN_AUTH_FILE, null);
  return { setupRequired: !savedAuth, usesEnvPasscode: false };
}

function issueSessionToken(): string {
  const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ role: 'owner', exp: expiresAt })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  next();
}

const rateBuckets = new Map<string, number[]>();

function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return false;
}

function isSafeExternalWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function saveSanitizedAttachment(
  enquiryId: string,
  fileName: string,
  dataBase64: string,
): string | undefined {
  ensureStorageDirs();
  const cleanName = sanitizeAttachmentFilename(fileName);
  const targetName = `${enquiryId}-${cleanName}`;
  const resolved = path.resolve(UPLOADS_DIR, targetName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid attachment destination.');
  }
  const stripped = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
  const buffer = Buffer.from(stripped, 'base64');
  if (buffer.byteLength > 4 * 1024 * 1024) {
    throw new Error('Attachment exceeds size limit.');
  }
  fs.writeFileSync(resolved, buffer);
  return cleanName;
}

function resolveEnquiryAttachmentPath(enquiry: EnquiryRecord): string | null {
  if (!enquiry.attachmentName) return null;
  const cleanName = sanitizeAttachmentFilename(enquiry.attachmentName);
  const targetName = `${enquiry.id}-${cleanName}`;
  const resolved = path.resolve(UPLOADS_DIR, targetName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolved)) {
    return null;
  }
  return resolved;
}

async function startServer(): Promise<void> {
  ensureStorageDirs();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'twistsystech-web' });
  });

  app.get('/api/content', (_req, res) => {
    const bundle = loadContentBundle();
    res.json(getPublicContentBundle(bundle));
  });

  app.post('/api/chat', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`chat:${clientIp}`, 30, 10 * 60 * 1000)) {
      res.status(429).json({
        error: 'Too many chat messages in a short time. Please wait a moment or contact us via WhatsApp.',
      });
      return;
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini chat is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets, or reach us on WhatsApp or the Contact form.',
      });
      return;
    }

    const parsed = validateChatRequest(req.body);
    if (!parsed.valid) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const bundle = getPublicContentBundle(loadContentBundle());
    const serviceList = bundle.services
      .map((s) => `- ${s.title}: ${s.shortSummary}`)
      .join('\n');

    const systemInstruction = `You are the official Twistsystech Virtual IT Support & Service Advisor for Twistsystech, a professional IT services company based in ${bundle.config.location}.
Brand tagline: "${bundle.config.tagline}"

Your role:
1. Help individuals, students, startups, SMEs, offices, schools, churches, and NGOs understand Twistsystech's services and troubleshoot common computer, laptop, software, cybersecurity, and networking questions clearly and practically.
2. Guide visitors toward submitting a formal service request on the Contact page or chatting on WhatsApp (${bundle.config.whatsappNumber}) when hands-on diagnostics, repairs, or installations are needed.

Twistsystech Services Currently Offered:
${serviceList}

Official Contact & Operating Hours:
- Phone: ${bundle.config.phoneNumber}
- WhatsApp: ${bundle.config.whatsappNumber}
- Email: ${bundle.config.businessEmail}
- Location: ${bundle.config.location}
- Regular Operating Hours: Sunday – Friday (Remote & On-Site Support)
- Emergency Saturday Support: 6:00 PM – 9:00 PM

Strict Rules:
- Keep responses concise, structured, practical, and easy to read (2–4 short paragraphs or simple "-" bullets).
- Write in clean plain text without Markdown syntax such as **bold**, *italics*, # headings, or backticks.
- Never invent fixed prices or promise specific turnaround guarantees; explain that quotes depend on diagnostics, hardware parts, and project scope, and invite the user to request a quote.
- Never invent client testimonials, years of experience, or unverified certifications.
- Never claim capabilities outside Twistsystech's listed services.`;

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const fallbackModel =
        parsed.model === 'gemini-4-hydrogen' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';
      const modelsToTry = [parsed.model, parsed.model, fallbackModel];

      let response: Awaited<ReturnType<ReturnType<typeof ai.chats.create>['sendMessage']>> | undefined;
      let lastError: unknown;

      for (let i = 0; i < modelsToTry.length; i++) {
        try {
          const chat = ai.chats.create({
            model: modelsToTry[i],
            history: parsed.history.map((turn) => ({
              role: turn.role,
              parts: [{ text: turn.text }],
            })),
            config: { systemInstruction },
          });
          response = await chat.sendMessage({ message: parsed.message });
          break;
        } catch (e) {
          lastError = e;
          const msg = e instanceof Error ? e.message : '';
          if (!msg.includes('UNAVAILABLE') && !msg.includes('503')) throw e;
          await new Promise((r) => setTimeout(r, 800));
        }
      }

      if (!response) throw lastError;
      const replyText = (response.text || '').trim();

      if (!replyText) {
        res.status(502).json({
          error: 'The assistant returned an empty response. Please try rephrasing your question.',
        });
        return;
      }

      res.json({
        reply: replyText,
        model: parsed.model,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach the AI assistant right now.';
      console.error('Gemini chat error:', message);
      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(502).json({
          error: 'Gemini API key error. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'Chat service quota reached temporarily. Please try again shortly or message us on WhatsApp.',
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to get a response from the IT assistant right now. Please try again or use our Contact form.',
      });
    }
  });

  app.post('/api/enquiries', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`enquiry:${clientIp}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({
        error: 'Too many submissions from this connection. Please wait a few minutes or contact us on WhatsApp.',
      });
      return;
    }

    const payload = (req.body || {}) as ContactFormPayload;
    const validation = validateEnquiryPayload(payload);

    if (validation.isSpamHoneypot) {
      res.status(400).json({ error: 'Submission could not be processed.' });
      return;
    }

    if (!validation.valid) {
      res.status(400).json({
        error: 'Please review the highlighted form fields.',
        fieldErrors: validation.errors,
      });
      return;
    }

    const id = crypto.randomUUID();
    const referenceCode = `TT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    let savedAttachmentName: string | undefined;

    if (payload.attachment && payload.attachment.dataBase64) {
      try {
        savedAttachmentName = saveSanitizedAttachment(
          id,
          payload.attachment.fileName,
          payload.attachment.dataBase64,
        );
      } catch {
        res.status(400).json({ error: 'Could not process the uploaded file.' });
        return;
      }
    }

    let emailForwarded = false;
    const webhookUrl = (process.env.ENQUIRY_WEBHOOK_URL || '').trim();
    if (webhookUrl && isSafeExternalWebhookUrl(webhookUrl)) {
      try {
        const forwardRes = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            referenceCode,
            recipientEmail: process.env.BUSINESS_NOTIFICATION_EMAIL || '',
            fullName: payload.fullName.trim(),
            phoneNumber: payload.phoneNumber.trim(),
            emailAddress: payload.emailAddress.trim(),
            serviceRequired: payload.serviceRequired,
            clientType: payload.clientType,
            location: payload.location.trim(),
            preferredContactMethod: payload.preferredContactMethod,
            description: payload.description.trim(),
          }),
          signal: AbortSignal.timeout(5000),
        });
        emailForwarded = forwardRes.ok;
      } catch {
        emailForwarded = false;
      }
    }

    const savedAttachmentMime =
      savedAttachmentName && payload.attachment
        ? resolveSafeAttachmentMimeType(payload.attachment.mimeType, savedAttachmentName)
        : undefined;

    const record: EnquiryRecord = {
      id,
      referenceCode,
      createdAt: new Date().toISOString(),
      status: 'new',
      fullName: payload.fullName.trim(),
      phoneNumber: payload.phoneNumber.trim(),
      emailAddress: payload.emailAddress.trim(),
      serviceRequired: payload.serviceRequired,
      clientType: payload.clientType,
      location: payload.location.trim(),
      preferredContactMethod: payload.preferredContactMethod,
      description: payload.description.trim(),
      attachmentName: savedAttachmentName,
      attachmentMimeType: savedAttachmentMime,
      emailForwarded,
    };

    const existing = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    existing.unshift(record);
    writeJsonFile(ENQUIRIES_FILE, existing);

    res.status(201).json({
      enquiry: record,
      emailForwardingConfigured: Boolean(webhookUrl && isSafeExternalWebhookUrl(webhookUrl)),
    });
  });

  app.use('/api/admin', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  app.get('/api/admin/status', (_req, res) => {
    res.json(getAdminStatus());
  });

  app.post('/api/admin/setup', (req, res) => {
    const status = getAdminStatus();
    if (!status.setupRequired) {
      res.status(403).json({ error: 'Owner passcode is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Owner password must be at least 8 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    writeJsonFile(ADMIN_AUTH_FILE, {
      salt,
      passwordHash,
      claimedAt: new Date().toISOString(),
    } satisfies AdminAuthRecord);

    const token = issueSessionToken();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`admin-login:${clientIp}`, 10, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Try again shortly.' });
      return;
    }

    const status = getAdminStatus();
    if (status.setupRequired) {
      res.status(400).json({ error: 'Owner password has not been set up yet.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (envPasscode.length > 0) {
      const provided = Buffer.from(password);
      const expected = Buffer.from(envPasscode);
      if (provided.length !== expected.length || !crypto.timingSafeEqual(provided, expected)) {
        res.status(401).json({ error: 'Invalid passcode.' });
        return;
      }
      res.json({ token: issueSessionToken() });
      return;
    }

    const savedAuth = readJsonFile<AdminAuthRecord | null>(ADMIN_AUTH_FILE, null);
    if (!savedAuth || !verifyPasswordHash(password, savedAuth.salt, savedAuth.passwordHash)) {
      res.status(401).json({ error: 'Invalid password.' });
      return;
    }

    res.json({ token: issueSessionToken() });
  });

  app.get('/api/admin/content', requireAdminAuth, (_req, res) => {
    res.json(loadContentBundle());
  });

  app.put('/api/admin/content', requireAdminAuth, (req, res) => {
    const incoming = req.body as Partial<SiteContentBundle>;
    if (!incoming || typeof incoming !== 'object' || !incoming.config) {
      res.status(400).json({ error: 'Invalid content payload.' });
      return;
    }
    const current = loadContentBundle();
    const updated: SiteContentBundle = {
      config: {
        ...current.config,
        ...incoming.config,
        socials: {
          ...current.config.socials,
          ...(incoming.config.socials || {}),
        },
      },
      services: Array.isArray(incoming.services) ? incoming.services : current.services,
      whyChoose: Array.isArray(incoming.whyChoose) ? incoming.whyChoose : current.whyChoose,
      processSteps: Array.isArray(incoming.processSteps)
        ? incoming.processSteps
        : current.processSteps,
      projects: Array.isArray(incoming.projects) ? incoming.projects : current.projects,
      testimonials: Array.isArray(incoming.testimonials)
        ? incoming.testimonials
        : current.testimonials,
      faqs: Array.isArray(incoming.faqs) ? incoming.faqs : current.faqs,
    };

    writeJsonFile(CONTENT_FILE, updated);
    res.json({
      adminBundle: updated,
      publicBundle: getPublicContentBundle(updated),
    });
  });

  app.get('/api/admin/enquiries', requireAdminAuth, (_req, res) => {
    const enquiries = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    res.json({ enquiries });
  });

  app.patch('/api/admin/enquiries/:id', requireAdminAuth, (req, res) => {
    const allowedStatuses: EnquiryStatus[] = ['new', 'in-review', 'responded', 'archived'];
    const status = req.body?.status as EnquiryStatus;
    if (!allowedStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const enquiries = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    const index = enquiries.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    enquiries[index] = { ...enquiries[index], status };
    writeJsonFile(ENQUIRIES_FILE, enquiries);
    res.json({ enquiry: enquiries[index] });
  });

  app.get('/api/admin/enquiries/:id/attachment', requireAdminAuth, (req, res) => {
    const enquiries = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    const enquiry = enquiries.find((item) => item.id === req.params.id);
    if (!enquiry || !enquiry.attachmentName) {
      res.status(404).json({ error: 'Attachment not found for this enquiry.' });
      return;
    }

    const filePath = resolveEnquiryAttachmentPath(enquiry);
    if (!filePath) {
      res.status(404).json({ error: 'Attachment file is missing on the server.' });
      return;
    }

    const safeName = sanitizeAttachmentFilename(enquiry.attachmentName);
    const mimeType = resolveSafeAttachmentMimeType(enquiry.attachmentMimeType, safeName);
    const disposition = req.query.disposition === 'inline' ? 'inline' : 'attachment';

    res.setHeader('Content-Type', mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`);
    res.sendFile(filePath);
  });

  app.delete('/api/admin/enquiries/:id', requireAdminAuth, (req, res) => {
    const enquiries = readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    const target = enquiries.find((item) => item.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    const attachmentPath = resolveEnquiryAttachmentPath(target);
    if (attachmentPath) {
      try {
        fs.unlinkSync(attachmentPath);
      } catch {
        // Ignore cleanup failure if file was already removed
      }
    }
    const filtered = enquiries.filter((item) => item.id !== req.params.id);
    writeJsonFile(ENQUIRIES_FILE, filtered);
    res.json({ deleted: true });
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Twistsystech server running on http://localhost:${port}`);
  });
}

startServer();
