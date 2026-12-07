const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createStore } = require('./db');

// Auto-load local .env file if present (never overrides existing hosting env vars)
const ENV_FILE = path.join(__dirname, '.env');
if (fs.existsSync(ENV_FILE) && typeof process.loadEnvFile === 'function') {
  try { process.loadEnvFile(ENV_FILE); } catch {}
}

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const MONGO_URI = (process.env.MONGO_URI || '').trim();
const DISABLE_REGISTRATION = /^(1|true|yes)$/i.test(String(process.env.DISABLE_REGISTRATION || '').trim());
const DB_PATH = path.resolve(process.env.DB_PATH || path.join(__dirname, 'dayschedule.db'));
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const SESSION_TTL_SEC = 60 * 60 * 24 * 30;
const COOKIE_NAME = 'ds_sid';
const MAX_SSE_PER_SPACE = 50;
const MAX_SPACES_PER_USER = 10;
const MAX_ITEMS_PER_DAY = 30;
const MAX_ITEMS_PER_SPACE = 1000;
const MAX_DATES_PER_SPACE = 200;
const MAX_HABITS_PER_SPACE = 20;
const MAX_ROUTINES_PER_SPACE = 20;
const MAX_MEMBERS_PER_SPACE = 15;

let store = null;

// SSE live sync clients per space
const sseClients = new Map();
function broadcast(spaceId, payload = {}) {
  const clients = sseClients.get(spaceId);
  if (!clients || clients.size === 0) return;
  const msg = `event: update\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of clients) {
    try {
      res.write(msg);
    } catch {
      clients.delete(res);
    }
  }
}

const VALID_COLORS = new Set(['default', 'indigo', 'rose', 'emerald', 'amber', 'sky']);
const VALID_CATEGORIES = new Set(['birthday', 'nameday', 'anniversary', 'event']);
const VALID_REPEATS = new Set(['none', 'daily', 'weekdays', 'weekly', 'monthly']);
const VALID_SPACE_TYPES = new Set(['personal', 'couple', 'family', 'team']);

const cleanStr = (val, max = 200) => String(val ?? '').trim().slice(0, max);
const validEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || ''));
const validDate = (s) => {
  const str = String(s || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  if (y < 1970 || y > 2150 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() + 1 === m && dt.getUTCDate() === d;
};
const validDayOfMonth = (month, day, year) => {
  const refYear = Number.isInteger(year) ? year : 2024; // leap year allows Feb 29 for recurring birthdays
  const maxDay = new Date(Date.UTC(refYear, month, 0)).getUTCDate();
  return Number.isInteger(day) && day >= 1 && day <= maxDay;
};
const validTime = (s) => s === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(String(s));
const validHex = (s) => /^#[0-9a-fA-F]{6}$/.test(String(s || ''));
const validIsoDate = (s) => {
  const ms = Date.parse(String(s || ''));
  return !Number.isNaN(ms) && ms >= Date.UTC(1970, 0, 1) && ms <= Date.now() + 120_000;
};

const cleanMembers = (val) => {
  const arr = Array.isArray(val) ? val : typeof val === 'string' ? val.split(',') : [];
  const seen = new Set();
  const out = [];
  for (const raw of arr) {
    const name = cleanStr(raw, 30);
    if (name && !seen.has(name.toLowerCase())) {
      seen.add(name.toLowerCase());
      out.push(name);
      if (out.length >= MAX_MEMBERS_PER_SPACE) break;
    }
  }
  return out;
};

function generateCode(len = 12) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) out += chars[bytes[i] % chars.length];
  return out;
}

function generateSpaceId() {
  return 'sp_' + crypto.randomBytes(8).toString('hex');
}

function generateHabitId() {
  return 'h_' + crypto.randomBytes(6).toString('hex');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const parts = String(stored || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, hex] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function sha256(str) {
  return crypto.createHash('sha256').update(String(str)).digest('hex');
}

async function createSession(userId) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256(rawToken);
  const expiresAt = Date.now() + SESSION_TTL_SEC * 1000;
  await store.createSession({ tokenHash, userId, expiresAt, createdAt: new Date().toISOString() });
  return rawToken;
}

async function getAuthUser(req) {
  const rawCookie = req.headers.cookie || '';
  const match = rawCookie.match(/(?:^|;\s*)ds_sid=([a-f0-9]{64})(?:;|$)/);
  if (!match) return null;
  const tokenHash = sha256(match[1]);
  const row = await store.getSessionUser(tokenHash);
  if (!row) return null;
  if (row.expiresAt < Date.now()) {
    await store.deleteSession(tokenHash);
    return null;
  }
  return { id: row.id, name: row.name, email: row.email, tokenHash };
}

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function expandRecurringItems(recurringRows, completedSet, fromIso, toIso) {
  if (!recurringRows.length) return [];
  const start = parseIsoDate(fromIso);
  const end = parseIsoDate(toIso);

  const out = [];
  for (const row of recurringRows) {
    const base = parseIsoDate(row.date);
    const baseDow = base.getDay();
    const baseDom = base.getDate();

    for (let cur = new Date(start); cur <= end; cur.setDate(cur.getDate() + 1)) {
      if (cur < base) continue;
      let match = false;
      if (row.repeat === 'daily') match = true;
      else if (row.repeat === 'weekdays') match = cur.getDay() >= 1 && cur.getDay() <= 5;
      else if (row.repeat === 'weekly') match = cur.getDay() === baseDow;
      else if (row.repeat === 'monthly') match = cur.getDate() === baseDom;

      if (match) {
        const iso = toIsoDate(cur);
        out.push({
          id: row.id,
          date: iso,
          baseDate: row.date,
          title: row.title,
          time: row.time,
          color: row.color,
          notes: row.notes,
          assignee: row.assignee || '',
          repeat: row.repeat,
          done: completedSet.has(`${row.id}:${iso}`),
          created_at: row.created_at
        });
      }
    }
  }
  return out;
}

function computeRoutineStreak(datesSet, todayIso) {
  let streak = 0;
  const cur = parseIsoDate(todayIso);
  if (!datesSet.has(todayIso)) {
    cur.setDate(cur.getDate() - 1);
  }
  while (datesSet.has(toIsoDate(cur))) {
    streak++;
    cur.setDate(cur.getDate() - 1);
  }
  return streak;
}

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'"
].join('; ');

const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': CSP
};

function isHttps(req) {
  return req.headers['x-forwarded-proto'] === 'https' || Boolean(req.socket && req.socket.encrypted);
}

function headersFor(req, extra = {}) {
  const h = { ...SEC_HEADERS, ...extra };
  if (isHttps(req)) {
    h['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  }
  return h;
}

function checkSameOrigin(req) {
  const host = String(req.headers.host || '').toLowerCase();
  if (!host) return true;
  const origin = req.headers.origin;
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }
  const referer = req.headers.referer;
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }
  return true;
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

const rateBuckets = new Map();
function checkRateLimit(bucket, ip, maxHits, windowMs) {
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  let entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    rateBuckets.set(key, entry);
  }
  entry.count++;
  return entry.count <= maxHits;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateBuckets.entries()) {
    if (now > v.resetAt) rateBuckets.delete(k);
  }
  if (store) {
    store.purgeExpiredSessions(now).catch(() => {});
  }
}, 15 * 60 * 1000).unref();

const json = (res, code, data, extraHeaders = {}) => {
  res.writeHead(code, {
    ...SEC_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
};

const readBody = (req, maxBytes = 65536) =>
  new Promise((resolve, reject) => {
    let size = 0;
    let body = '';
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      body += chunk;
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        const parsed = JSON.parse(body);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(Object.assign(new Error('Invalid JSON object'), { status: 400 }));
        }
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });

const DEMO_ITEM_TITLES = new Set([
  'Morning standup',
  'Gym — upper body',
  'Buy groceries & meal prep',
  'Read 20 pages',
  'Dentist appointment',
  'Review weekly goals',
  'Pay rent & utilities'
]);
const DEMO_DATE_TITLES = new Set([
  "Alex's Birthday",
  'Wedding Anniversary',
  'Summer Vacation Flight',
  "Mom's Birthday"
]);
const DEMO_ROUTINE_TITLES = new Set([
  'Drink 2L Water',
  '30 min Workout',
  'Read 20 min',
  '10 min Meditation'
]);
const DEMO_HABIT_IDS = new Set(['demo-alcohol-free', 'demo-sugar-free']);

function offsetIsoDate(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function hasDemoData(spaceId) {
  const [items, dates, routines, habits] = await Promise.all([
    store.getAllItems(spaceId),
    store.listDates(spaceId),
    store.listRoutines(spaceId),
    store.listHabits(spaceId)
  ]);
  return (
    habits.some((h) => DEMO_HABIT_IDS.has(h.id)) ||
    routines.some((r) => DEMO_ROUTINE_TITLES.has(r.title)) ||
    items.some((i) => DEMO_ITEM_TITLES.has(i.title)) ||
    dates.some((d) => DEMO_DATE_TITLES.has(d.title))
  );
}

async function seedDemoData(spaceId) {
  const nowIso = new Date().toISOString();
  const today = offsetIsoDate(0);
  const yesterday = offsetIsoDate(-1);
  const twoDaysAgo = offsetIsoDate(-2);
  const tomorrow = offsetIsoDate(1);
  const inThreeDays = offsetIsoDate(3);

  const existingItems = await store.getAllItems(spaceId);
  const hasItem = (title) => existingItems.some((i) => i.title.toLowerCase() === title.toLowerCase());

  const demoTasks = [
    { date: twoDaysAgo, title: 'Morning standup', time: '09:30', color: 'indigo', notes: 'Quick daily team sync', repeat: 'weekdays', doneDates: [twoDaysAgo, yesterday] },
    { date: today, title: 'Gym — upper body', time: '18:00', color: 'sky', notes: 'Bench press, pull-ups, shoulders', repeat: 'none', doneDates: [] },
    { date: today, title: 'Buy groceries & meal prep', time: '16:30', color: 'emerald', notes: 'Chicken, veggies, oats, fruit', repeat: 'none', doneDates: [today] },
    { date: yesterday, title: 'Read 20 pages', time: '21:30', color: 'default', notes: 'Before bed — no phone', repeat: 'daily', doneDates: [yesterday] },
    { date: tomorrow, title: 'Dentist appointment', time: '11:00', color: 'rose', notes: 'Annual checkup', repeat: 'none', doneDates: [] },
    { date: inThreeDays, title: 'Review weekly goals', time: '10:00', color: 'amber', notes: 'Plan next week priorities', repeat: 'weekly', doneDates: [] },
    { date: offsetIsoDate(6), title: 'Pay rent & utilities', time: '09:00', color: 'amber', notes: 'Monthly transfer', repeat: 'monthly', doneDates: [] }
  ];

  for (const t of demoTasks) {
    if (hasItem(t.title)) continue;
    const created = await store.createItem(spaceId, {
      date: t.date,
      title: t.title,
      time: t.time,
      color: t.color,
      notes: t.notes,
      assignee: '',
      repeat: t.repeat,
      createdAt: nowIso
    });
    for (const doneDate of t.doneDates) {
      if (t.repeat === 'none') {
        await store.updateItem(spaceId, created.id, {
          title: t.title,
          date: t.date,
          time: t.time,
          color: t.color,
          notes: t.notes,
          assignee: '',
          repeat: 'none',
          done: 1
        });
      } else {
        await store.setItemCompletion(created.id, doneDate, true);
      }
    }
  }

  const existingRoutines = await store.listRoutines(spaceId);
  const hasRoutine = (title) => existingRoutines.some((r) => r.title.toLowerCase() === title.toLowerCase());
  const demoRoutines = [
    { title: 'Drink 2L Water', icon: '💧', color: '#0ea5e9', offsets: [-4, -3, -2, -1, 0] },
    { title: '30 min Workout', icon: '🏃', color: '#10b981', offsets: [-4, -2, -1] },
    { title: 'Read 20 min', icon: '📚', color: '#8b5cf6', offsets: [-3, -2, -1, 0] },
    { title: '10 min Meditation', icon: '🧘', color: '#4f46e5', offsets: [-2, -1] }
  ];
  for (const r of demoRoutines) {
    if (hasRoutine(r.title)) continue;
    const created = await store.createRoutine(spaceId, {
      title: r.title,
      icon: r.icon,
      color: r.color,
      createdAt: nowIso
    });
    for (const off of r.offsets) {
      await store.toggleRoutineLog(created.id, offsetIsoDate(off));
    }
  }

  const existingDates = await store.listDates(spaceId);
  const hasDate = (title) => existingDates.some((d) => d.title.toLowerCase() === title.toLowerCase());
  const addDaysDate = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return { month: d.getMonth() + 1, day: d.getDate() };
  };
  const d1 = addDaysDate(3);
  const d2 = addDaysDate(11);
  const d3 = addDaysDate(28);
  const d4 = addDaysDate(55);

  const demoDates = [
    { title: "Alex's Birthday", category: 'birthday', month: d1.month, day: d1.day, year: 1998, recurring: true, notes: 'Pick up gift & cake' },
    { title: 'Wedding Anniversary', category: 'anniversary', month: d2.month, day: d2.day, year: 2022, recurring: true, notes: 'Book dinner reservation' },
    { title: 'Summer Vacation Flight', category: 'event', month: d3.month, day: d3.day, year: new Date().getFullYear(), recurring: false, notes: 'Check-in opens 24h before' },
    { title: "Mom's Birthday", category: 'birthday', month: d4.month, day: d4.day, year: 1971, recurring: true, notes: 'Flowers & family lunch' }
  ];
  for (const ev of demoDates) {
    if (hasDate(ev.title)) continue;
    await store.createDate(spaceId, { ...ev, createdAt: nowIso });
  }

  const existingHabits = await store.listHabits(spaceId);
  const hasHabit = (id) => existingHabits.some((h) => h.id === id);
  const daysAgoIso = (days) => new Date(Date.now() - days * 86400000).toISOString();
  const demoHabits = [
    { id: 'demo-alcohol-free', name: 'Alcohol-Free', icon: '🍺', color: '#10b981', startDate: daysAgoIso(34) },
    { id: 'demo-sugar-free', name: 'No Sweets', icon: '🍬', color: '#f43f5e', startDate: daysAgoIso(9) }
  ];
  for (const h of demoHabits) {
    if (hasHabit(h.id)) continue;
    await store.createHabit(spaceId, { ...h, createdAt: nowIso });
  }
}

async function clearDemoData(spaceId) {
  const [items, dates, routines, habits] = await Promise.all([
    store.getAllItems(spaceId),
    store.listDates(spaceId),
    store.listRoutines(spaceId),
    store.listHabits(spaceId)
  ]);
  for (const i of items) {
    if (DEMO_ITEM_TITLES.has(i.title)) await store.deleteItem(spaceId, i.id);
  }
  for (const d of dates) {
    if (DEMO_DATE_TITLES.has(d.title)) await store.deleteDate(spaceId, d.id);
  }
  for (const r of routines) {
    if (DEMO_ROUTINE_TITLES.has(r.title)) await store.deleteRoutine(spaceId, r.id);
  }
  for (const h of habits) {
    if (DEMO_HABIT_IDS.has(h.id)) await store.deleteHabit(spaceId, h.id);
  }
}

async function requireSpace(spaceId, userId, res) {
  const space = await store.getAuthorizedSpace(spaceId, userId);
  if (!space) {
    json(res, 404, { error: 'Access denied or calendar not found' });
    return null;
  }
  return space;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/manifest+json; charset=utf-8'
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname;

  try {
    const ip = getClientIp(req);

    // Healthcheck for hosting platforms
    if (p === '/api/health' && req.method === 'GET') {
      return json(res, 200, { ok: true, db: store ? store.kind : 'starting', uptime: Math.floor(process.uptime()) });
    }

    // CSRF protection for state-changing requests
    if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method) && !checkSameOrigin(req)) {
      return json(res, 403, { error: 'Invalid request origin' });
    }

    // GET /api/auth/me
    if (p === '/api/auth/me' && req.method === 'GET') {
      const user = await getAuthUser(req);
      if (!user) return json(res, 200, { authenticated: false, user: null, registrationDisabled: DISABLE_REGISTRATION });
      return json(res, 200, {
        authenticated: true,
        registrationDisabled: DISABLE_REGISTRATION,
        user: { id: user.id, name: user.name, email: user.email }
      });
    }

    // POST /api/auth/register
    if (p === '/api/auth/register' && req.method === 'POST') {
      if (DISABLE_REGISTRATION) {
        return json(res, 403, { error: 'New account registration is disabled' });
      }
      if (!checkRateLimit('register', ip, 10, 15 * 60 * 1000)) {
        return json(res, 429, { error: 'Too many registration attempts. Please try again later.' });
      }
      const b = await readBody(req, 4096);
      const name = cleanStr(b.name, 50);
      const email = cleanStr(b.email, 120).toLowerCase();
      const password = String(b.password || '');

      if (!name) return json(res, 400, { error: 'Please enter your name' });
      if (!validEmail(email)) return json(res, 400, { error: 'Please enter a valid email address' });
      if (password.length < 8) return json(res, 400, { error: 'Password must be at least 8 characters' });
      if (password.length > 128) return json(res, 400, { error: 'Password is too long' });

      if (await store.getUserByEmail(email)) {
        return json(res, 409, { error: 'An account with this email already exists' });
      }

      const isFirstUser = (await store.countUsers()) === 0;
      const now = new Date().toISOString();
      const pwHash = hashPassword(password);
      const createdUser = await store.createUser({ name, email, passwordHash: pwHash, createdAt: now });

      const inv = generateCode(12);
      const claimedLegacy = isFirstUser ? await store.claimLegacyDefaultSpace(createdUser.id, inv, now) : false;

      if (!claimedLegacy) {
        const spId = generateSpaceId();
        await store.createSpace({
          id: spId,
          name: 'My Calendar',
          color: '#4f46e5',
          type: 'personal',
          members: [],
          ownerId: createdUser.id,
          inviteCode: inv,
          createdAt: now
        });
        await seedDemoData(spId);
      }

      const token = await createSession(createdUser.id);
      const secureAttr = isHttps(req) ? '; Secure' : '';
      return json(
        res,
        201,
        { authenticated: true, user: createdUser },
        {
          'Set-Cookie': `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SEC}${secureAttr}`
        }
      );
    }

    // POST /api/auth/login
    if (p === '/api/auth/login' && req.method === 'POST') {
      if (!checkRateLimit('login', ip, 12, 15 * 60 * 1000)) {
        return json(res, 429, { error: 'Too many login attempts. Please try again in 15 minutes.' });
      }
      const b = await readBody(req, 4096);
      const email = cleanStr(b.email, 120).toLowerCase();
      const password = String(b.password || '');

      const user = await store.getUserByEmail(email);
      if (!user || !verifyPassword(password, user.password_hash)) {
        return json(res, 401, { error: 'Invalid email or password' });
      }

      const token = await createSession(user.id);
      const secureAttr = isHttps(req) ? '; Secure' : '';
      return json(
        res,
        200,
        { authenticated: true, user: { id: user.id, name: user.name, email: user.email } },
        {
          'Set-Cookie': `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SEC}${secureAttr}`
        }
      );
    }

    // POST /api/auth/logout
    if (p === '/api/auth/logout' && req.method === 'POST') {
      const user = await getAuthUser(req);
      if (user) await store.deleteSession(user.tokenHash);
      const secureAttr = isHttps(req) ? '; Secure' : '';
      return json(
        res,
        200,
        { ok: true },
        {
          'Set-Cookie': `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secureAttr}`
        }
      );
    }

    // POST /api/auth/password (change own password & revoke other sessions)
    if (p === '/api/auth/password' && req.method === 'POST') {
      if (!checkRateLimit('password', ip, 8, 15 * 60 * 1000)) {
        return json(res, 429, { error: 'Too many password change attempts. Please try again later.' });
      }
      const sessionUser = await getAuthUser(req);
      if (!sessionUser) return json(res, 401, { error: 'Authentication required' });
      const b = await readBody(req, 4096);
      const currentPassword = String(b.currentPassword || '');
      const newPassword = String(b.newPassword || '');
      if (newPassword.length < 8) return json(res, 400, { error: 'New password must be at least 8 characters' });
      if (newPassword.length > 128) return json(res, 400, { error: 'New password is too long' });
      if (currentPassword === newPassword) return json(res, 400, { error: 'New password must differ from current password' });

      const fullUser = await store.getUserById(sessionUser.id);
      if (!fullUser || !verifyPassword(currentPassword, fullUser.password_hash)) {
        return json(res, 401, { error: 'Current password is incorrect' });
      }

      await store.updateUserPassword(fullUser.id, hashPassword(newPassword));
      await store.deleteOtherSessions(fullUser.id, sessionUser.tokenHash);
      return json(res, 200, { ok: true });
    }

    // All remaining /api/* endpoints require authentication
    let authUser = null;
    if (p.startsWith('/api/')) {
      if (!checkRateLimit('api', ip, 240, 60 * 1000)) {
        return json(res, 429, { error: 'Too many requests. Please slow down.' });
      }
      authUser = await getAuthUser(req);
      if (!authUser) {
        return json(res, 401, { error: 'Authentication required' });
      }
    }

    // POST /api/download-cert
    if (p === '/api/download-cert' && req.method === 'POST') {
      const b = await readBody(req, 6 * 1024 * 1024);
      if (!b.imageBase64) return json(res, 400, { error: 'Missing image data' });
      const base64Data = String(b.imageBase64).replace(/^data:image\/png;base64,/, '');
      const imgBuffer = Buffer.from(base64Data, 'base64');
      if (imgBuffer.length < 8 || imgBuffer[0] !== 0x89 || imgBuffer[1] !== 0x50 || imgBuffer[2] !== 0x4e || imgBuffer[3] !== 0x47) {
        return json(res, 400, { error: 'Invalid PNG format' });
      }
      const rawFilename = cleanStr(b.filename || 'Dyplom_DaySchedule.png', 120).replace(/[^a-zA-Z0-9._-]/g, '_');
      const safeFilename = rawFilename.endsWith('.png') ? rawFilename : `${rawFilename}.png`;

      res.writeHead(200, headersFor(req, {
        'Content-Type': 'image/png',
        'Content-Disposition': `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodeURIComponent(safeFilename)}`,
        'Content-Length': imgBuffer.length,
        'Cache-Control': 'no-store'
      }));
      return res.end(imgBuffer);
    }

    // GET /api/spaces
    if (p === '/api/spaces' && req.method === 'GET') {
      return json(res, 200, await store.listUserSpaces(authUser.id));
    }

    // POST /api/spaces
    if (p === '/api/spaces' && req.method === 'POST') {
      const b = await readBody(req);
      const name = cleanStr(b.name, 60);
      if (!name) return json(res, 400, { error: 'Name is required' });
      const userSpaces = await store.listUserSpaces(authUser.id);
      if (userSpaces.length >= MAX_SPACES_PER_USER) {
        return json(res, 400, { error: `Maximum of ${MAX_SPACES_PER_USER} calendars per account reached` });
      }
      const color = validHex(b.color) ? b.color : '#4f46e5';
      const type = VALID_SPACE_TYPES.has(b.type) ? b.type : 'personal';
      const members = cleanMembers(b.members);

      const spId = generateSpaceId();
      let inviteCode = generateCode(12);
      while (await store.inviteCodeExists(inviteCode)) {
        inviteCode = generateCode(12);
      }
      const now = new Date().toISOString();
      await store.createSpace({ id: spId, name, color, type, members, ownerId: authUser.id, inviteCode, createdAt: now });
      return json(res, 201, await store.getAuthorizedSpace(spId, authUser.id));
    }

    // POST /api/spaces/join
    if (p === '/api/spaces/join' && req.method === 'POST') {
      if (!checkRateLimit('join', ip, 15, 15 * 60 * 1000)) {
        return json(res, 429, { error: 'Too many join attempts. Please try again later.' });
      }
      const b = await readBody(req, 2048);
      const inviteCode = cleanStr(b.code, 32).toUpperCase();
      if (!inviteCode) return json(res, 400, { error: 'Please enter an invite code' });

      const spaceId = await store.getSpaceIdByInviteCode(inviteCode);
      if (!spaceId) {
        return json(res, 404, { error: 'Invalid or expired invite code' });
      }

      await store.addSpaceMember(spaceId, authUser.id, 'member', new Date().toISOString());
      broadcast(spaceId, { kind: 'space' });
      return json(res, 200, await store.getAuthorizedSpace(spaceId, authUser.id));
    }

    // Space-scoped routes: /api/spaces/:code/...
    const spaceMatch = p.match(/^\/api\/spaces\/([A-Za-z0-9_-]{2,40})(\/.*)?$/);
    if (spaceMatch) {
      const code = spaceMatch[1];
      const sub = spaceMatch[2] || '';

      if (sub === '' && req.method === 'GET') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const demo = await hasDemoData(code);
        return json(res, 200, { ...space, hasDemoData: demo });
      }

      if (sub === '' && req.method === 'DELETE') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        if (space.role !== 'owner') {
          return json(res, 403, { error: 'Only the owner can delete this calendar' });
        }
        const userSpaces = await store.listUserSpaces(authUser.id);
        if (userSpaces.length <= 1) {
          return json(res, 400, { error: 'You cannot delete your only remaining calendar' });
        }
        await store.deleteSpace(code);
        broadcast(code, { kind: 'space' });
        return json(res, 200, { ok: true });
      }

      if (sub === '/import' && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        if (space.role !== 'owner') {
          return json(res, 403, { error: 'Only the owner can import backups' });
        }
        const b = await readBody(req, 1024 * 1024);
        const nowIso = new Date().toISOString();
        const imported = { items: 0, dates: 0, habits: 0, routines: 0 };

        if (Array.isArray(b.items)) {
          const existingItems = await store.getAllItems(code);
          const itemKey = (i) => `${i.date}|${i.title.toLowerCase()}|${i.time || ''}`;
          const seen = new Set(existingItems.map(itemKey));
          let totalCount = existingItems.length;
          for (const raw of b.items) {
            if (totalCount >= MAX_ITEMS_PER_SPACE) break;
            const title = cleanStr(raw && raw.title, 200);
            const date = cleanStr(raw && raw.date, 10);
            const time = cleanStr(raw && raw.time, 5);
            if (!title || !validDate(date) || !validTime(time)) continue;
            const k = `${date}|${title.toLowerCase()}|${time}`;
            if (seen.has(k)) continue;
            seen.add(k);
            const color = VALID_COLORS.has(raw.color) ? raw.color : 'default';
            const notes = cleanStr(raw.notes, 400);
            const assignee = cleanStr(raw.assignee, 30);
            const repeat = VALID_REPEATS.has(raw.repeat) ? raw.repeat : 'none';
            const created = await store.createItem(code, { date, title, time, color, notes, assignee, repeat, createdAt: nowIso });
            if (raw.done && repeat === 'none') {
              await store.updateItem(code, created.id, { date, title, time, color, notes, assignee, repeat, done: 1 });
            }
            totalCount++;
            imported.items++;
          }
        }

        if (Array.isArray(b.dates)) {
          const existingDates = await store.listDates(code);
          const seen = new Set(existingDates.map((d) => `${d.title.toLowerCase()}|${d.month}|${d.day}`));
          let totalCount = existingDates.length;
          for (const raw of b.dates) {
            if (totalCount >= MAX_DATES_PER_SPACE) break;
            const title = cleanStr(raw && raw.title, 120);
            const month = Number(raw && raw.month);
            const day = Number(raw && raw.day);
            const year = raw && raw.year !== undefined && raw.year !== '' && raw.year !== null ? Number(raw.year) : null;
            if (!title || !Number.isInteger(month) || month < 1 || month > 12) continue;
            if (year !== null && (!Number.isInteger(year) || year < 1900 || year > 2150)) continue;
            if (!validDayOfMonth(month, day, year)) continue;
            const k = `${title.toLowerCase()}|${month}|${day}`;
            if (seen.has(k)) continue;
            seen.add(k);
            const category = VALID_CATEGORIES.has(raw.category) ? raw.category : 'birthday';
            const recurring = raw.recurring !== false;
            const notes = cleanStr(raw.notes, 400);
            await store.createDate(code, { title, category, month, day, year, recurring, notes, createdAt: nowIso });
            totalCount++;
            imported.dates++;
          }
        }

        if (Array.isArray(b.habits)) {
          const existingHabits = await store.listHabits(code);
          const seen = new Set(existingHabits.map((h) => h.name.toLowerCase()));
          let totalCount = existingHabits.length;
          for (const raw of b.habits) {
            if (totalCount >= MAX_HABITS_PER_SPACE) break;
            const name = cleanStr(raw && raw.name, 100);
            if (!name || seen.has(name.toLowerCase())) continue;
            seen.add(name.toLowerCase());
            const icon = cleanStr((raw && raw.icon) || '⚡', 12) || '⚡';
            const color = validHex(raw && raw.color) ? raw.color : '#10b981';
            const startDate = validIsoDate(raw && raw.startDate) ? new Date(raw.startDate).toISOString() : nowIso;
            await store.createHabit(code, { id: generateHabitId(), name, icon, color, startDate, createdAt: nowIso });
            totalCount++;
            imported.habits++;
          }
        }

        if (Array.isArray(b.routines)) {
          const existingRoutines = await store.listRoutines(code);
          const seen = new Set(existingRoutines.map((r) => r.title.toLowerCase()));
          let totalCount = existingRoutines.length;
          for (const raw of b.routines) {
            if (totalCount >= MAX_ROUTINES_PER_SPACE) break;
            const title = cleanStr(raw && raw.title, 80);
            if (!title || seen.has(title.toLowerCase())) continue;
            seen.add(title.toLowerCase());
            const icon = cleanStr((raw && raw.icon) || '💧', 12) || '💧';
            const color = validHex(raw && raw.color) ? raw.color : '#4f46e5';
            await store.createRoutine(code, { title, icon, color, createdAt: nowIso });
            totalCount++;
            imported.routines++;
          }
        }

        broadcast(code, { kind: 'import' });
        return json(res, 200, { ok: true, imported });
      }

      if (sub === '/demo' && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        if (space.role !== 'owner') {
          return json(res, 403, { error: 'Only the owner can load sample data' });
        }
        await seedDemoData(code);
        broadcast(code, { kind: 'demo' });
        return json(res, 200, { ok: true, hasDemoData: true });
      }

      if (sub === '/demo' && req.method === 'DELETE') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        if (space.role !== 'owner') {
          return json(res, 403, { error: 'Only the owner can delete sample data' });
        }
        await clearDemoData(code);
        broadcast(code, { kind: 'demo' });
        return json(res, 200, { ok: true, hasDemoData: false });
      }

      if (sub === '' && req.method === 'PATCH') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        if (space.role !== 'owner') {
          return json(res, 403, { error: 'Only the owner can edit calendar settings' });
        }
        const b = await readBody(req);
        const name = b.name !== undefined ? cleanStr(b.name, 60) : space.name;
        const color = validHex(b.color) ? b.color : space.color;
        const type = VALID_SPACE_TYPES.has(b.type) ? b.type : space.type;
        const members = b.members !== undefined ? cleanMembers(b.members) : space.members;
        if (!name) return json(res, 400, { error: 'Name is required' });
        await store.updateSpace(code, { name, color, type, members });
        broadcast(code, { kind: 'space' });
        return json(res, 200, await store.getAuthorizedSpace(code, authUser.id));
      }

      if (sub === '/rotate-invite' && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        if (space.role !== 'owner') {
          return json(res, 403, { error: 'Only the owner can rotate the invite code' });
        }
        let nextCode = generateCode(12);
        while (await store.inviteCodeExists(nextCode)) {
          nextCode = generateCode(12);
        }
        await store.updateSpaceInviteCode(code, nextCode);
        return json(res, 200, { inviteCode: nextCode });
      }

      if (sub === '/leave' && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        if (space.role === 'owner') {
          return json(res, 400, { error: 'The owner cannot leave their own calendar' });
        }
        await store.removeSpaceMember(code, authUser.id);
        broadcast(code, { kind: 'space' });
        return json(res, 200, { ok: true });
      }

      const kickMatch = sub.match(/^\/users\/(\d+)$/);
      if (kickMatch && req.method === 'DELETE') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        if (space.role !== 'owner') {
          return json(res, 403, { error: 'Only the owner can remove members' });
        }
        const targetUid = Number(kickMatch[1]);
        if (targetUid === authUser.id) {
          return json(res, 400, { error: 'You cannot remove yourself' });
        }
        await store.removeSpaceMember(code, targetUid);
        broadcast(code, { kind: 'space' });
        return json(res, 200, { ok: true });
      }

      // SSE GET /api/spaces/:code/stream
      if (sub === '/stream' && req.method === 'GET') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const currentSet = sseClients.get(code);
        if (currentSet && currentSet.size >= MAX_SSE_PER_SPACE) {
          return json(res, 429, { error: 'Too many active connections' });
        }
        res.writeHead(200, headersFor(req, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
          'X-Accel-Buffering': 'no'
        }));
        res.write('event: connected\ndata: {"ok":true}\n\n');
        if (!sseClients.has(code)) sseClients.set(code, new Set());
        sseClients.get(code).add(res);
        const ping = setInterval(() => {
          try { res.write(': ping\n\n'); } catch { clearInterval(ping); }
        }, 25000);
        req.on('close', () => {
          clearInterval(ping);
          const set = sseClients.get(code);
          if (set) {
            set.delete(res);
            if (set.size === 0) sseClients.delete(code);
          }
        });
        return;
      }

      // ITEMS
      if (sub === '/items' && req.method === 'GET') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const from = url.searchParams.get('from');
        const to = url.searchParams.get('to');
        let result;
        if (validDate(from) && validDate(to)) {
          const { singleRows, recurringRows, completedSet } = await store.getItemsForRange(code, from, to);
          result = [...singleRows, ...expandRecurringItems(recurringRows, completedSet, from, to)];
        } else {
          result = await store.getAllItems(code);
        }
        result.sort((a, b) => {
          if (a.date !== b.date) return a.date.localeCompare(b.date);
          if (a.done !== b.done) return a.done ? 1 : -1;
          if ((a.time === '') !== (b.time === '')) return a.time === '' ? 1 : -1;
          if (a.time !== b.time) return a.time.localeCompare(b.time);
          return a.id - b.id;
        });
        return json(res, 200, result);
      }

      if (sub === '/items' && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const b = await readBody(req);
        const title = cleanStr(b.title, 200);
        const date = cleanStr(b.date, 10);
        const time = cleanStr(b.time, 5);
        const color = VALID_COLORS.has(b.color) ? b.color : 'default';
        const notes = cleanStr(b.notes, 400);
        const assignee = cleanStr(b.assignee, 30);
        const repeat = VALID_REPEATS.has(b.repeat) ? b.repeat : 'none';

        if (!title) return json(res, 400, { error: 'Title required' });
        if (!validDate(date)) return json(res, 400, { error: 'Invalid date' });
        if (!validTime(time)) return json(res, 400, { error: 'Invalid time' });

        // Prevent duplicate task on the same day with same title & time
        const existingDay = await store.getItemsForRange(code, date, date);
        if (existingDay.singleRows.length >= MAX_ITEMS_PER_DAY) {
          return json(res, 400, { error: `Daily task limit (${MAX_ITEMS_PER_DAY}) reached for this date` });
        }
        const allSpaceItems = await store.getAllItems(code);
        if (allSpaceItems.length >= MAX_ITEMS_PER_SPACE) {
          return json(res, 400, { error: `Calendar task limit (${MAX_ITEMS_PER_SPACE}) reached` });
        }
        const dupItem = existingDay.singleRows.find(
          (i) => i.title.toLowerCase() === title.toLowerCase() && i.time === time && i.assignee === assignee
        );
        if (dupItem) {
          return json(res, 409, { error: 'This task already exists on that date' });
        }

        const created = await store.createItem(code, {
          date, title, time, color, notes, assignee, repeat, createdAt: new Date().toISOString()
        });
        broadcast(code, { kind: 'item' });
        return json(res, 201, created);
      }

      const itemMatch = sub.match(/^\/items\/(\d+)$/);
      if (itemMatch) {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const id = Number(itemMatch[1]);
        const existing = await store.getItem(code, id);
        if (!existing) return json(res, 404, { error: 'Not found' });

        if (req.method === 'PATCH') {
          const b = await readBody(req);
          if (existing.repeat !== 'none' && b.done !== undefined && validDate(b.occurrenceDate)) {
            await store.setItemCompletion(id, b.occurrenceDate, !!b.done);
            broadcast(code, { kind: 'item' });
            return json(res, 200, {
              ...existing,
              date: b.occurrenceDate,
              baseDate: existing.date,
              done: !!b.done
            });
          }

          const title = b.title !== undefined ? cleanStr(b.title, 200) : existing.title;
          const date = b.date !== undefined ? cleanStr(b.date, 10) : existing.date;
          const time = b.time !== undefined ? cleanStr(b.time, 5) : existing.time;
          const color = VALID_COLORS.has(b.color) ? b.color : existing.color;
          const notes = b.notes !== undefined ? cleanStr(b.notes, 400) : existing.notes;
          const assignee = b.assignee !== undefined ? cleanStr(b.assignee, 30) : (existing.assignee || '');
          const repeat = VALID_REPEATS.has(b.repeat) ? b.repeat : existing.repeat;
          const done = b.done !== undefined ? !!b.done : existing.done;

          if (!title) return json(res, 400, { error: 'Title required' });
          if (!validDate(date)) return json(res, 400, { error: 'Invalid date' });
          if (!validTime(time)) return json(res, 400, { error: 'Invalid time' });

          await store.updateItem(code, id, { date, title, time, color, notes, assignee, repeat, done });
          broadcast(code, { kind: 'item' });
          return json(res, 200, { id, date, title, time, color, notes, assignee, repeat, done, created_at: existing.created_at });
        }

        if (req.method === 'DELETE') {
          await store.deleteItem(code, id);
          broadcast(code, { kind: 'item' });
          return json(res, 200, { ok: true });
        }
      }

      // DATES
      if (sub === '/dates' && req.method === 'GET') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        return json(res, 200, await store.listDates(code));
      }

      if (sub === '/dates' && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const b = await readBody(req);
        const title = cleanStr(b.title, 120);
        const category = VALID_CATEGORIES.has(b.category) ? b.category : 'birthday';
        const month = Number(b.month);
        const day = Number(b.day);
        const year = b.year !== undefined && b.year !== '' && b.year !== null ? Number(b.year) : null;
        const recurring = b.recurring !== false;
        const notes = cleanStr(b.notes, 400);

        if (!title) return json(res, 400, { error: 'Title required' });
        if (!Number.isInteger(month) || month < 1 || month > 12) return json(res, 400, { error: 'Invalid month' });
        if (year !== null && (!Number.isInteger(year) || year < 1900 || year > 2150)) return json(res, 400, { error: 'Invalid year' });
        if (!validDayOfMonth(month, day, year)) return json(res, 400, { error: 'Invalid day for selected month' });

        const existingDates = await store.listDates(code);
        if (existingDates.length >= MAX_DATES_PER_SPACE) {
          return json(res, 400, { error: `Maximum of ${MAX_DATES_PER_SPACE} important dates reached` });
        }
        if (existingDates.some((d) => d.title.toLowerCase() === title.toLowerCase() && d.month === month && d.day === day)) {
          return json(res, 409, { error: 'This date is already saved' });
        }

        const created = await store.createDate(code, {
          title, category, month, day, year, recurring, notes, createdAt: new Date().toISOString()
        });
        broadcast(code, { kind: 'date' });
        return json(res, 201, created);
      }

      const dateMatch = sub.match(/^\/dates\/(\d+)$/);
      if (dateMatch) {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const id = Number(dateMatch[1]);
        const existing = await store.getDate(code, id);
        if (!existing) return json(res, 404, { error: 'Not found' });

        if (req.method === 'PATCH') {
          const b = await readBody(req);
          const title = b.title !== undefined ? cleanStr(b.title, 120) : existing.title;
          const category = VALID_CATEGORIES.has(b.category) ? b.category : existing.category;
          const month = b.month !== undefined ? Number(b.month) : existing.month;
          const day = b.day !== undefined ? Number(b.day) : existing.day;
          const year = b.year !== undefined ? (b.year === '' || b.year === null ? null : Number(b.year)) : existing.year;
          const recurring = b.recurring !== undefined ? !!b.recurring : existing.recurring;
          const notes = b.notes !== undefined ? cleanStr(b.notes, 400) : existing.notes;

          if (!title) return json(res, 400, { error: 'Title required' });
          if (!Number.isInteger(month) || month < 1 || month > 12) return json(res, 400, { error: 'Invalid month' });
          if (!Number.isInteger(day) || day < 1 || day > 31) return json(res, 400, { error: 'Invalid day' });
          if (year !== null && (!Number.isInteger(year) || year < 1900 || year > 2150)) return json(res, 400, { error: 'Invalid year' });

          await store.updateDate(code, id, { title, category, month, day, year, recurring, notes });
          broadcast(code, { kind: 'date' });
          return json(res, 200, { id, title, category, month, day, year, recurring, notes, created_at: existing.created_at });
        }

        if (req.method === 'DELETE') {
          await store.deleteDate(code, id);
          broadcast(code, { kind: 'date' });
          return json(res, 200, { ok: true });
        }
      }

      // HABITS
      if (sub === '/habits' && req.method === 'GET') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        return json(res, 200, await store.listHabits(code));
      }

      if (sub === '/habits' && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const b = await readBody(req);
        const name = cleanStr(b.name, 100);
        const icon = cleanStr(b.icon || '⚡', 12) || '⚡';
        const color = validHex(b.color) ? b.color : '#10b981';
        const startDate = validIsoDate(b.startDate) ? new Date(b.startDate).toISOString() : new Date().toISOString();
        if (!name) return json(res, 400, { error: 'Please enter a challenge name' });
        if (b.startDate && !validIsoDate(b.startDate)) {
          return json(res, 400, { error: 'Start date cannot be in the future' });
        }

        const existingHabits = await store.listHabits(code);
        if (existingHabits.length >= MAX_HABITS_PER_SPACE) {
          return json(res, 400, { error: `Maximum of ${MAX_HABITS_PER_SPACE} challenges per calendar reached` });
        }
        if (existingHabits.some((h) => h.name.toLowerCase() === name.toLowerCase())) {
          return json(res, 409, { error: 'This challenge already exists' });
        }

        const created = await store.createHabit(code, {
          id: generateHabitId(), name, icon, color, startDate, createdAt: new Date().toISOString()
        });
        broadcast(code, { kind: 'habit' });
        return json(res, 201, created);
      }

      const habitResetMatch = sub.match(/^\/habits\/([A-Za-z0-9_-]{1,64})\/reset$/);
      if (habitResetMatch && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const id = habitResetMatch[1];
        const existing = await store.getHabit(code, id);
        if (!existing) return json(res, 404, { error: 'Challenge not found' });

        const history = [...(existing.resetHistory || []), { date: existing.startDate }];
        const now = new Date().toISOString();
        await store.updateHabit(code, id, {
          name: existing.name, icon: existing.icon, color: existing.color, startDate: now, resetHistory: history
        });
        broadcast(code, { kind: 'habit' });
        return json(res, 200, { ...existing, startDate: now, resetHistory: history });
      }

      const habitMatch = sub.match(/^\/habits\/([A-Za-z0-9_-]{1,64})$/);
      if (habitMatch) {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const id = habitMatch[1];
        const existing = await store.getHabit(code, id);
        if (!existing) return json(res, 404, { error: 'Challenge not found' });

        if (req.method === 'PATCH') {
          const b = await readBody(req);
          const name = b.name !== undefined ? cleanStr(b.name, 100) : existing.name;
          const icon = b.icon !== undefined ? (cleanStr(b.icon, 12) || '⚡') : existing.icon;
          const color = validHex(b.color) ? b.color : existing.color;
          const startDate = b.startDate !== undefined && validIsoDate(b.startDate)
            ? new Date(b.startDate).toISOString()
            : existing.startDate;
          if (!name) return json(res, 400, { error: 'Please enter a challenge name' });

          await store.updateHabit(code, id, { name, icon, color, startDate, resetHistory: existing.resetHistory });
          broadcast(code, { kind: 'habit' });
          return json(res, 200, { ...existing, name, icon, color, startDate });
        }

        if (req.method === 'DELETE') {
          await store.deleteHabit(code, id);
          broadcast(code, { kind: 'habit' });
          return json(res, 200, { ok: true });
        }
      }

      // ROUTINES
      if (sub === '/routines' && req.method === 'GET') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const todayIso = validDate(url.searchParams.get('today'))
          ? url.searchParams.get('today')
          : toIsoDate(new Date());
        const routines = await store.listRoutines(code);
        const out = await Promise.all(
          routines.map(async (r) => {
            const logs = await store.getRoutineLogs(r.id, 90);
            const datesSet = new Set(logs);
            return { ...r, logs, doneToday: datesSet.has(todayIso), streak: computeRoutineStreak(datesSet, todayIso) };
          })
        );
        return json(res, 200, out);
      }

      if (sub === '/routines' && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const b = await readBody(req);
        const title = cleanStr(b.title, 80);
        const icon = cleanStr(b.icon || '💧', 12) || '💧';
        const color = validHex(b.color) ? b.color : '#4f46e5';
        if (!title) return json(res, 400, { error: 'Please enter a routine name' });

        const existingRoutines = await store.listRoutines(code);
        if (existingRoutines.length >= MAX_ROUTINES_PER_SPACE) {
          return json(res, 400, { error: `Maximum of ${MAX_ROUTINES_PER_SPACE} daily routines per calendar reached` });
        }
        if (existingRoutines.some((r) => r.title.toLowerCase() === title.toLowerCase())) {
          return json(res, 409, { error: 'This routine already exists' });
        }

        const created = await store.createRoutine(code, { title, icon, color, createdAt: new Date().toISOString() });
        broadcast(code, { kind: 'routine' });
        return json(res, 201, { ...created, logs: [], doneToday: false, streak: 0 });
      }

      const routineToggleMatch = sub.match(/^\/routines\/(\d+)\/toggle$/);
      if (routineToggleMatch && req.method === 'POST') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const id = Number(routineToggleMatch[1]);
        const existing = await store.getRoutine(code, id);
        if (!existing) return json(res, 404, { error: 'Routine not found' });

        const b = await readBody(req);
        const date = validDate(b.date) ? b.date : toIsoDate(new Date());
        const todayRef = validDate(b.today) ? b.today : date;
        const done = await store.toggleRoutineLog(id, date);
        const logs = await store.getRoutineLogs(id, 90);
        broadcast(code, { kind: 'routine' });
        return json(res, 200, { id, date, done, logs, streak: computeRoutineStreak(new Set(logs), todayRef) });
      }

      const routineMatch = sub.match(/^\/routines\/(\d+)$/);
      if (routineMatch) {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const id = Number(routineMatch[1]);
        const existing = await store.getRoutine(code, id);
        if (!existing) return json(res, 404, { error: 'Routine not found' });

        if (req.method === 'PATCH') {
          const b = await readBody(req);
          const title = b.title !== undefined ? cleanStr(b.title, 80) : existing.title;
          const icon = b.icon !== undefined ? (cleanStr(b.icon, 12) || '💧') : existing.icon;
          const color = validHex(b.color) ? b.color : existing.color;
          if (!title) return json(res, 400, { error: 'Please enter a routine name' });
          await store.updateRoutine(code, id, { title, icon, color });
          broadcast(code, { kind: 'routine' });
          return json(res, 200, { ...existing, title, icon, color });
        }

        if (req.method === 'DELETE') {
          await store.deleteRoutine(code, id);
          broadcast(code, { kind: 'routine' });
          return json(res, 200, { ok: true });
        }
      }

      // SUMMARY
      if (sub === '/summary' && req.method === 'GET') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;

        const now = new Date();
        const yearParam = Number(url.searchParams.get('year'));
        const year = Number.isInteger(yearParam) && yearParam >= 1970 && yearParam <= 2150 ? yearParam : now.getFullYear();
        const todayIso = validDate(url.searchParams.get('today')) ? url.searchParams.get('today') : toIsoDate(now);

        const yearStart = `${year}-01-01`;
        const yearEnd = `${year}-12-31`;
        const { singleRows, recurringRows, completedSet } = await store.getItemsForRange(code, yearStart, yearEnd);

        let expandedRecurring = [];
        if (todayIso >= yearStart) {
          const recEnd = todayIso < yearEnd ? todayIso : yearEnd;
          expandedRecurring = expandRecurringItems(recurringRows, completedSet, yearStart, recEnd);
        }
        const allYearItems = [...singleRows, ...expandedRecurring];

        const routines = await store.listRoutines(code);
        const routineLogs = await store.getRoutineLogsInRange(routines.map((r) => r.id), yearStart, yearEnd);
        const allDates = (await store.listDates(code)).filter((d) => d.recurring || d.year === year);

        const months = Array.from({ length: 12 }, (_, idx) => ({
          month: idx + 1,
          tasksDone: 0,
          tasksTotal: 0,
          tasksPlanned: 0,
          routineCheckins: 0,
          activeDays: 0,
          datesCount: 0
        }));

        const dayActivity = {};
        const ensureDay = (iso) => {
          if (!dayActivity[iso]) dayActivity[iso] = { tasksDone: 0, tasksTotal: 0, routinesDone: 0 };
          return dayActivity[iso];
        };

        for (const item of allYearItems) {
          const mIdx = Number(item.date.slice(5, 7)) - 1;
          if (mIdx < 0 || mIdx > 11) continue;
          const isFutureSingle = item.repeat === 'none' && item.date > todayIso && !item.done;
          if (isFutureSingle) {
            months[mIdx].tasksPlanned++;
          } else {
            months[mIdx].tasksTotal++;
            const da = ensureDay(item.date);
            da.tasksTotal++;
            if (item.done) {
              months[mIdx].tasksDone++;
              da.tasksDone++;
            }
          }
        }

        const routineByMonthMap = new Map();
        for (const r of routines) routineByMonthMap.set(r.id, Array(12).fill(0));
        for (const log of routineLogs) {
          const mIdx = Number(log.date.slice(5, 7)) - 1;
          if (mIdx >= 0 && mIdx <= 11) {
            months[mIdx].routineCheckins++;
            const arr = routineByMonthMap.get(log.routine_id);
            if (arr) arr[mIdx]++;
            ensureDay(log.date).routinesDone++;
          }
        }

        for (const [iso, act] of Object.entries(dayActivity)) {
          if (act.tasksDone > 0 || act.routinesDone > 0) {
            const mIdx = Number(iso.slice(5, 7)) - 1;
            if (mIdx >= 0 && mIdx <= 11) months[mIdx].activeDays++;
          }
        }

        for (const d of allDates) {
          if (d.month >= 1 && d.month <= 12) months[d.month - 1].datesCount++;
        }

        const routinesSummary = await Promise.all(
          routines.map(async (r) => {
            const logsForStreak = await store.getRoutineLogs(r.id, 120);
            const byMonth = routineByMonthMap.get(r.id) || Array(12).fill(0);
            return {
              id: r.id,
              title: r.title,
              icon: r.icon,
              color: r.color,
              byMonth,
              yearTotal: byMonth.reduce((a, b) => a + b, 0),
              streak: computeRoutineStreak(new Set(logsForStreak), todayIso)
            };
          })
        );

        const totals = months.reduce(
          (acc, m) => {
            acc.tasksDone += m.tasksDone;
            acc.tasksTotal += m.tasksTotal;
            acc.tasksPlanned += m.tasksPlanned;
            acc.routineCheckins += m.routineCheckins;
            acc.activeDays += m.activeDays;
            acc.datesCount += m.datesCount;
            return acc;
          },
          { tasksDone: 0, tasksTotal: 0, tasksPlanned: 0, routineCheckins: 0, activeDays: 0, datesCount: 0 }
        );

        return json(res, 200, { year, totals, months, routines: routinesSummary, dayActivity });
      }

      // EXPORT
      if (sub === '/export' && req.method === 'GET') {
        const space = await requireSpace(code, authUser.id, res);
        if (!space) return;
        const [items, dates, habits, routinesRaw] = await Promise.all([
          store.getAllItems(code),
          store.listDates(code),
          store.listHabits(code),
          store.listRoutines(code)
        ]);
        const routines = await Promise.all(
          routinesRaw.map(async (r) => ({ ...r, logs: await store.getRoutineLogs(r.id, 1000) }))
        );

        const payload = JSON.stringify({
          exportedAt: new Date().toISOString(),
          space: { id: space.id, name: space.name, type: space.type, members: space.members },
          items,
          dates,
          habits,
          routines
        }, null, 2);

        const fname = `DaySchedule_${code}_${toIsoDate(new Date())}.json`;
        res.writeHead(200, headersFor(req, {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="${fname}"`,
          'Cache-Control': 'no-store'
        }));
        return res.end(payload);
      }
    }

    // Static files from /public (strictly jailed to PUBLIC_DIR)
    if (req.method === 'GET') {
      const rel = p === '/' ? '/index.html' : p;
      const filePath = path.resolve(PUBLIC_DIR, '.' + rel);
      if (
        filePath.startsWith(PUBLIC_DIR + path.sep) &&
        fs.existsSync(filePath) &&
        fs.statSync(filePath).isFile()
      ) {
        const ext = path.extname(filePath);
        res.writeHead(200, headersFor(req, {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store'
        }));
        return res.end(fs.readFileSync(filePath));
      }
    }

    json(res, 404, { error: 'Not found' });
  } catch (err) {
    const status = err && Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) {
      console.error('[Server Error]', err);
      return json(res, 500, { error: 'Server error' });
    }
    json(res, status, { error: err.message || 'Bad request' });
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use.`);
    process.exit(1);
  }
  console.error(err);
});

const shutdown = () => {
  for (const clients of sseClients.values()) {
    for (const r of clients) {
      try { r.end(); } catch {}
    }
  }
  server.close(async () => {
    if (store) await store.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 1500).unref();
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

(async () => {
  try {
    store = await createStore({ mongoUri: MONGO_URI, dbPath: DB_PATH });
    server.listen(PORT, HOST, () => {
      console.log(`DaySchedule: http://localhost:${PORT} [DB: ${store.kind}]`);
    });
  } catch (err) {
    console.error('Database connection error:', err.message);
    process.exit(1);
  }
})();
