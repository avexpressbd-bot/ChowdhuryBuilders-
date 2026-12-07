import express from 'express';
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const CONTENT_FILE = path.resolve(DATA_DIR, 'site-content.json');
const LEADS_FILE = path.resolve(DATA_DIR, 'leads.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

// Ensure data & uploads directories exist safely
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
};

function detectSafeUploadType(
  buf: Buffer,
  kind: string,
  origName: string,
): { ext: string; mimeType: string } | null {
  if (buf.length < 8) return null;

  // Check image signatures
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isWebp =
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP';

  if (kind === 'image' || kind === 'plan') {
    if (isJpg) return { ext: '.jpg', mimeType: 'image/jpeg' };
    if (isPng) return { ext: '.png', mimeType: 'image/png' };
    if (isWebp) return { ext: '.webp', mimeType: 'image/webp' };
  }

  // Check PDF signature (only allowed for floor plans / brochures)
  const isPdf = buf.subarray(0, 5).toString('ascii') === '%PDF-';
  if (isPdf && kind === 'plan') {
    return { ext: '.pdf', mimeType: 'application/pdf' };
  }

  // Check video signatures (allowed for video kind)
  const isFtyp = buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp';
  const isWebm = buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;

  if (kind === 'video') {
    if (isFtyp) {
      const brand = buf.subarray(8, 12).toString('ascii');
      if (brand === 'qt  ' || origName.toLowerCase().endsWith('.mov')) {
        return { ext: '.mov', mimeType: 'video/quicktime' };
      }
      return { ext: '.mp4', mimeType: 'video/mp4' };
    }
    if (isWebm) {
      return { ext: '.webm', mimeType: 'video/webm' };
    }
  }

  return null;
}

// Signing secret kept only in memory or process.env
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

interface AdminAuthRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

interface LeadRecord {
  id: string;
  source: 'site-visit' | 'joint-venture' | 'contact' | 'project-inquiry' | 'flat-sale';
  name: string;
  phone: string;
  email?: string;
  projectOrTopic?: string;
  message?: string;
  meta?: Record<string, string>;
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}

function readJsonSafe<T>(filePath: string, fallback: T): T {
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    return fallback;
  }
  try {
    if (!fs.existsSync(resolved)) return fallback;
    const raw = fs.readFileSync(resolved, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonSafe(filePath: string, data: unknown): void {
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid file path');
  }
  const tmpPath = `${resolved}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, resolved);
}

function hashPasscode(passcode: string, saltHex: string): string {
  return crypto.scryptSync(passcode, saltHex, 64).toString('hex');
}

function verifySecretString(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf-8');
  const b = Buffer.from(expected, 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getAuthState(): { configuredViaEnv: boolean; claimed: boolean } {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode.length > 0) {
    return { configuredViaEnv: true, claimed: true };
  }
  const authRecord = readJsonSafe<AdminAuthRecord | null>(ADMIN_AUTH_FILE, null);
  return { configuredViaEnv: false, claimed: Boolean(authRecord && authRecord.hash) };
}

function issueToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
    'utf-8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!verifySecretString(sig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'অনুমোদন প্রয়োজন (Unauthorized)' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyToken(token)) {
    res.status(401).json({ error: 'সেশনের মেয়াদ শেষ হয়েছে বা টোকেন সঠিক নয়' });
    return;
  }
  next();
}

function cleanStr(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // 1. Public: Get current saved site content (returns null if using client default seed)
  app.get('/api/site-content', (_req, res) => {
    const saved = readJsonSafe<Record<string, unknown> | null>(CONTENT_FILE, null);
    res.json({ content: saved });
  });

  // 2. Public: Admin setup/auth status
  app.get('/api/admin/status', (_req, res) => {
    const state = getAuthState();
    res.json(state);
  });

  // 3. Public (One-Time First-Run Setup when env ADMIN_PASSCODE is unset)
  app.post('/api/admin/claim', (req, res) => {
    const state = getAuthState();
    if (state.configuredViaEnv || state.claimed) {
      res.status(409).json({ error: 'এডমিন পাসকোড ইতিমধ্যে সেট করা হয়েছে।' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 64) {
      res.status(400).json({ error: 'কমপক্ষে ৬ অক্ষরের পাসকোড দিন।' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(passcode, salt);
    writeJsonSafe(ADMIN_AUTH_FILE, {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });
    const token = issueToken();
    res.json({ token });
  });

  // 4. Public: Admin Login
  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'পাসকোড লিখুন।' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      if (!verifySecretString(passcode, envPasscode)) {
        res.status(401).json({ error: 'ভুল পাসকোড দেওয়া হয়েছে।' });
        return;
      }
      res.json({ token: issueToken() });
      return;
    }

    const authRecord = readJsonSafe<AdminAuthRecord | null>(ADMIN_AUTH_FILE, null);
    if (!authRecord) {
      res.status(400).json({ error: 'প্রথমে এডমিন পাসকোড সেটআপ করুন।' });
      return;
    }
    const candidateHash = hashPasscode(passcode, authRecord.salt);
    if (!verifySecretString(candidateHash, authRecord.hash)) {
      res.status(401).json({ error: 'ভুল পাসকোড দেওয়া হয়েছে।' });
      return;
    }
    res.json({ token: issueToken() });
  });

  // 5. Protected: Save & Update Full Site Content
  app.put('/api/site-content', requireAdmin, (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || !body.content || typeof body.content !== 'object') {
      res.status(400).json({ error: 'সঠিক সাইট ডাটা ফরম্যাট নয়।' });
      return;
    }
    const content = body.content as Record<string, unknown>;
    if (!Array.isArray(content.projects) || !Array.isArray(content.areas)) {
      res.status(400).json({ error: 'প্রজেক্ট ও এলাকা তালিকা আবশ্যক।' });
      return;
    }
    writeJsonSafe(CONTENT_FILE, {
      ...content,
      updatedAt: new Date().toISOString(),
    });
    res.json({ ok: true, updatedAt: new Date().toISOString() });
  });

  // 6. Protected: Reset Site Content to Default Seed
  app.delete('/api/site-content', requireAdmin, (_req, res) => {
    if (fs.existsSync(CONTENT_FILE)) {
      fs.unlinkSync(CONTENT_FILE);
    }
    res.json({ ok: true });
  });

  // 6B. Protected: Upload image, video, or floor plan / brochure PDF from computer
  app.post(
    '/api/upload',
    requireAdmin,
    express.raw({ type: 'application/octet-stream', limit: '42mb' }),
    (req, res) => {
      const rawKind = cleanStr(req.headers['x-upload-kind'], 20);
      const kind = rawKind === 'video' || rawKind === 'plan' ? rawKind : 'image';
      let origName = '';
      try {
        origName = decodeURIComponent(cleanStr(req.headers['x-original-name'], 240));
      } catch {
        origName = cleanStr(req.headers['x-original-name'], 240);
      }

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: 'কোনো ফাইল পাওয়া যায়নি।' });
        return;
      }

      const maxBytes = kind === 'video' ? 40 * 1024 * 1024 : 15 * 1024 * 1024;
      if (req.body.length > maxBytes) {
        res.status(413).json({ error: 'ফাইলের আকার অনুমোদিত সীমার চেয়ে বেশি।' });
        return;
      }

      const detected = detectSafeUploadType(req.body, kind, origName);
      if (!detected) {
        res.status(400).json({
          error:
            kind === 'video'
              ? 'শুধুমাত্র MP4, WebM বা MOV ভিডিও ফাইল আপলোড করা যাবে।'
              : kind === 'plan'
                ? 'শুধুমাত্র JPG, PNG, WebP ছবি অথবা PDF ফাইল আপলোড করা যাবে।'
                : 'শুধুমাত্র JPG, PNG বা WebP ছবি আপলোড করা যাবে।',
        });
        return;
      }

      const safeFilename = `cb-${Date.now()}-${crypto.randomBytes(8).toString('hex')}${detected.ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'অবৈধ ফাইল পাথ।' });
        return;
      }

      fs.writeFileSync(targetPath, req.body);
      res.status(201).json({
        url: `/api/uploads/${safeFilename}`,
        ext: detected.ext,
        mimeType: detected.mimeType,
        size: req.body.length,
      });
    },
  );

  // 6C. Public: Safely serve uploaded images, videos, and PDFs with range support
  app.get('/api/uploads/:filename', (req, res) => {
    const filename = cleanStr(req.params.filename, 80);
    if (!/^cb-\d+-[a-f0-9]{16}\.(jpg|png|webp|mp4|mov|webm|pdf)$/.test(filename)) {
      res.status(404).end();
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    const ext = path.extname(filename);
    const mimeType = MIME_BY_EXT[ext] || 'application/octet-stream';
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // 7. Public: Submit Lead / Inquiry / Site Visit / Land Proposal / Flat Booking
  app.post('/api/leads', (req, res) => {
    const body = req.body || {};
    const allowedSources = ['site-visit', 'joint-venture', 'contact', 'project-inquiry', 'flat-sale'];
    const source = allowedSources.includes(body.source) ? body.source : 'contact';
    const name = cleanStr(body.name, 120);
    const phone = cleanStr(body.phone, 30);
    const email = cleanStr(body.email, 120);
    const projectOrTopic = cleanStr(body.projectOrTopic, 200);
    const message = cleanStr(body.message, 2000);

    if (!name || !phone) {
      res.status(400).json({ error: 'নাম এবং মোবাইল নম্বর আবশ্যক।' });
      return;
    }

    const safeMeta: Record<string, string> = {};
    if (body.meta && typeof body.meta === 'object') {
      for (const [k, v] of Object.entries(body.meta as Record<string, unknown>)) {
        if (typeof v === 'string') {
          safeMeta[cleanStr(k, 40)] = cleanStr(v, 240);
        }
      }
    }

    const leads = readJsonSafe<LeadRecord[]>(LEADS_FILE, []);
    const newLead: LeadRecord = {
      id: `CB-${Date.now().toString().slice(-6)}-${crypto.randomInt(100, 999)}`,
      source,
      name,
      phone,
      email: email || undefined,
      projectOrTopic: projectOrTopic || undefined,
      message: message || undefined,
      meta: Object.keys(safeMeta).length > 0 ? safeMeta : undefined,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    leads.unshift(newLead);
    writeJsonSafe(LEADS_FILE, leads.slice(0, 500));
    res.status(201).json({ ok: true, id: newLead.id });
  });

  // 8. Protected: Get All Leads
  app.get('/api/leads', requireAdmin, (_req, res) => {
    const leads = readJsonSafe<LeadRecord[]>(LEADS_FILE, []);
    res.json({ leads });
  });

  // 9. Protected: Update Lead Status
  app.patch('/api/leads/:id', requireAdmin, (req, res) => {
    const id = cleanStr(req.params.id, 60);
    const status = req.body?.status;
    if (status !== 'new' && status !== 'contacted' && status !== 'closed') {
      res.status(400).json({ error: 'অবৈধ স্ট্যাটাস' });
      return;
    }
    const leads = readJsonSafe<LeadRecord[]>(LEADS_FILE, []);
    const idx = leads.findIndex((l) => l.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'তথ্য পাওয়া যায়নি' });
      return;
    }
    leads[idx].status = status;
    writeJsonSafe(LEADS_FILE, leads);
    res.json({ ok: true });
  });

  // 10. Protected: Delete Lead
  app.delete('/api/leads/:id', requireAdmin, (req, res) => {
    const id = cleanStr(req.params.id, 60);
    const leads = readJsonSafe<LeadRecord[]>(LEADS_FILE, []);
    const next = leads.filter((l) => l.id !== id);
    writeJsonSafe(LEADS_FILE, next);
    res.json({ ok: true });
  });

  // Handle oversized raw uploads cleanly
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ error: 'ফাইলটি অনেক বড়। অনুগ্রহ করে ৪০ মেগাবাইটের কম ফাইল দিন।' });
      return;
    }
    next(err);
  });

  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production';
  if (Boolean(process.env.K_SERVICE) && !process.env.DISABLE_HMR) {
    process.env.DISABLE_HMR = 'true';
  }
  const disableHmr = process.env.DISABLE_HMR === 'true';
  if (!isProd) {
    if (disableHmr) {
      app.get('/@vite/client', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function injectQuery(url) { return url; }
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Chowdhury Builders server running on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
