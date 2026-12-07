dconst fs = require('fs');
const path = require('path');

const VALID_SPACE_TYPES = new Set(['personal', 'couple', 'family', 'team']);

function parseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function createSqliteStore(dbPath) {
  const { DatabaseSync } = require('node:sqlite');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA synchronous = NORMAL;');
  db.exec('PRAGMA busy_timeout = 5000;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS spaces (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#4f46e5',
      type TEXT NOT NULL DEFAULT 'personal',
      members TEXT NOT NULL DEFAULT '[]',
      owner_id INTEGER,
      invite_code TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS space_members (
      space_id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      joined_at TEXT NOT NULL,
      PRIMARY KEY (space_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      space_id TEXT NOT NULL DEFAULT 'default',
      date TEXT NOT NULL,
      title TEXT NOT NULL,
      time TEXT NOT NULL DEFAULT '',
      color TEXT NOT NULL DEFAULT 'default',
      notes TEXT NOT NULL DEFAULT '',
      assignee TEXT NOT NULL DEFAULT '',
      repeat TEXT NOT NULL DEFAULT 'none',
      done INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS item_completions (
      item_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      PRIMARY KEY (item_id, date)
    );
    CREATE TABLE IF NOT EXISTS dates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      space_id TEXT NOT NULL DEFAULT 'default',
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'birthday',
      month INTEGER NOT NULL,
      day INTEGER NOT NULL,
      year INTEGER,
      recurring INTEGER NOT NULL DEFAULT 1,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS habits (
      id TEXT PRIMARY KEY,
      space_id TEXT NOT NULL DEFAULT 'default',
      name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT '⚡',
      color TEXT NOT NULL DEFAULT '#10b981',
      start_date TEXT NOT NULL,
      reset_history TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS routines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      space_id TEXT NOT NULL DEFAULT 'default',
      title TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT '✓',
      color TEXT NOT NULL DEFAULT '#4f46e5',
      created_at TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS routine_logs (
      routine_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      PRIMARY KEY (routine_id, date)
    );
  `);

  const itemCols = new Set(db.prepare('PRAGMA table_info(items)').all().map((c) => c.name));
  if (!itemCols.has('repeat')) db.exec("ALTER TABLE items ADD COLUMN repeat TEXT NOT NULL DEFAULT 'none'");
  if (!itemCols.has('assignee')) db.exec("ALTER TABLE items ADD COLUMN assignee TEXT NOT NULL DEFAULT ''");

  const spaceCols = new Set(db.prepare('PRAGMA table_info(spaces)').all().map((c) => c.name));
  if (!spaceCols.has('type')) db.exec("ALTER TABLE spaces ADD COLUMN type TEXT NOT NULL DEFAULT 'personal'");
  if (!spaceCols.has('members')) db.exec("ALTER TABLE spaces ADD COLUMN members TEXT NOT NULL DEFAULT '[]'");
  if (!spaceCols.has('owner_id')) db.exec('ALTER TABLE spaces ADD COLUMN owner_id INTEGER');
  if (!spaceCols.has('invite_code')) db.exec('ALTER TABLE spaces ADD COLUMN invite_code TEXT');

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_exp ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS idx_space_members_user ON space_members(user_id);
    CREATE INDEX IF NOT EXISTS idx_spaces_invite ON spaces(invite_code);
    CREATE INDEX IF NOT EXISTS idx_items_space_date ON items(space_id, date);
    CREATE INDEX IF NOT EXISTS idx_items_space_repeat ON items(space_id, repeat);
    CREATE INDEX IF NOT EXISTS idx_dates_space_md ON dates(space_id, month, day);
    CREATE INDEX IF NOT EXISTS idx_habits_space ON habits(space_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_routines_space ON routines(space_id, id);
    CREATE INDEX IF NOT EXISTS idx_routine_logs_date ON routine_logs(routine_id, date);
  `);

  function serializeSpace(row, role) {
    const joinedUsers = db
      .prepare(
        `SELECT u.id, u.name, sm.role
         FROM space_members sm
         JOIN users u ON u.id = sm.user_id
         WHERE sm.space_id = ?
         ORDER BY CASE WHEN sm.role = 'owner' THEN 0 ELSE 1 END, u.name ASC`
      )
      .all(row.id);
    return {
      id: row.id,
      name: row.name,
      color: row.color,
      type: VALID_SPACE_TYPES.has(row.type) ? row.type : 'personal',
      members: parseJsonArray(row.members),
      role,
      inviteCode: role === 'owner' ? row.invite_code || null : null,
      joinedUsers,
      created_at: row.created_at
    };
  }

  function serializeHabit(row) {
    return {
      id: row.id,
      name: row.name,
      icon: row.icon,
      color: row.color,
      startDate: row.start_date,
      resetHistory: parseJsonArray(row.reset_history),
      created_at: row.created_at
    };
  }

  return {
    kind: 'sqlite',
    async close() {
      try { db.close(); } catch { }
    },

    // Users & Sessions
    async countUsers() {
      return Number(db.prepare('SELECT COUNT(*) as c FROM users').get().c);
    },
    async getUserByEmail(email) {
      return db.prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?').get(email) || null;
    },
    async getUserById(userId) {
      return db.prepare('SELECT id, name, email, password_hash FROM users WHERE id = ?').get(userId) || null;
    },
    async updateUserPassword(userId, passwordHash) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, userId);
    },
    async createUser({ name, email, passwordHash, createdAt }) {
      const ins = db
        .prepare('INSERT INTO users(name, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
        .run(name, email, passwordHash, createdAt);
      return { id: Number(ins.lastInsertRowid), name, email };
    },
    async createSession({ tokenHash, userId, expiresAt, createdAt }) {
      db.prepare('INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
        .run(tokenHash, userId, expiresAt, createdAt);
    },
    async getSessionUser(tokenHash) {
      const row = db
        .prepare(
          `SELECT u.id, u.name, u.email, s.expires_at
           FROM sessions s
           JOIN users u ON u.id = s.user_id
           WHERE s.token_hash = ?`
        )
        .get(tokenHash);
      return row ? { id: row.id, name: row.name, email: row.email, expiresAt: row.expires_at } : null;
    },
    async deleteSession(tokenHash) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    },
    async deleteOtherSessions(userId, keepTokenHash) {
      db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').run(userId, keepTokenHash);
    },
    async purgeExpiredSessions(nowMs) {
      db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(nowMs);
    },

    // Spaces
    async claimLegacyDefaultSpace(userId, inviteCode, now) {
      const legacy = db.prepare("SELECT id FROM spaces WHERE id = 'default' AND owner_id IS NULL").get();
      if (!legacy) return false;
      db.prepare("UPDATE spaces SET owner_id = ?, invite_code = COALESCE(invite_code, ?) WHERE id = 'default'")
        .run(userId, inviteCode);
      db.prepare("INSERT OR IGNORE INTO space_members(space_id, user_id, role, joined_at) VALUES ('default', ?, 'owner', ?)")
        .run(userId, now);
      return true;
    },
    async inviteCodeExists(code) {
      return Boolean(db.prepare('SELECT 1 FROM spaces WHERE invite_code = ?').get(code));
    },
    async createSpace({ id, name, color, type, members, ownerId, inviteCode, createdAt }) {
      db.prepare(
        'INSERT INTO spaces(id, name, color, type, members, owner_id, invite_code, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(id, name, color, type, JSON.stringify(members), ownerId, inviteCode, createdAt);
      db.prepare('INSERT INTO space_members(space_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)')
        .run(id, ownerId, 'owner', createdAt);
    },
    async addSpaceMember(spaceId, userId, role, joinedAt) {
      db.prepare('INSERT OR IGNORE INTO space_members(space_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)')
        .run(spaceId, userId, role, joinedAt);
    },
    async listUserSpaces(userId) {
      const rows = db
        .prepare(
          `SELECT s.id, s.name, s.color, s.type, s.members, s.owner_id, s.invite_code, s.created_at, sm.role
           FROM spaces s
           JOIN space_members sm ON sm.space_id = s.id
           WHERE sm.user_id = ?
           ORDER BY s.created_at ASC`
        )
        .all(userId);
      return rows.map((r) => serializeSpace(r, r.role));
    },
    async getAuthorizedSpace(spaceId, userId) {
      const row = db
        .prepare(
          `SELECT s.id, s.name, s.color, s.type, s.members, s.owner_id, s.invite_code, s.created_at, sm.role
           FROM spaces s
           JOIN space_members sm ON sm.space_id = s.id
           WHERE s.id = ? AND sm.user_id = ?`
        )
        .get(spaceId, userId);
      return row ? serializeSpace(row, row.role) : null;
    },
    async getSpaceIdByInviteCode(code) {
      const row = db.prepare('SELECT id FROM spaces WHERE invite_code = ?').get(code);
      return row ? row.id : null;
    },
    async updateSpace(spaceId, { name, color, type, members }) {
      db.prepare('UPDATE spaces SET name = ?, color = ?, type = ?, members = ? WHERE id = ?')
        .run(name, color, type, JSON.stringify(members), spaceId);
    },
    async updateSpaceInviteCode(spaceId, inviteCode) {
      db.prepare('UPDATE spaces SET invite_code = ? WHERE id = ?').run(inviteCode, spaceId);
    },
    async removeSpaceMember(spaceId, userId) {
      db.prepare('DELETE FROM space_members WHERE space_id = ? AND user_id = ?').run(spaceId, userId);
    },
    async deleteSpace(spaceId) {
      const itemIds = db.prepare('SELECT id FROM items WHERE space_id = ?').all(spaceId).map((r) => r.id);
      for (const id of itemIds) db.prepare('DELETE FROM item_completions WHERE item_id = ?').run(id);
      const routineIds = db.prepare('SELECT id FROM routines WHERE space_id = ?').all(spaceId).map((r) => r.id);
      for (const id of routineIds) db.prepare('DELETE FROM routine_logs WHERE routine_id = ?').run(id);
      db.prepare('DELETE FROM items WHERE space_id = ?').run(spaceId);
      db.prepare('DELETE FROM dates WHERE space_id = ?').run(spaceId);
      db.prepare('DELETE FROM habits WHERE space_id = ?').run(spaceId);
      db.prepare('DELETE FROM routines WHERE space_id = ?').run(spaceId);
      db.prepare('DELETE FROM space_members WHERE space_id = ?').run(spaceId);
      db.prepare('DELETE FROM spaces WHERE id = ?').run(spaceId);
    },

    // Items
    async getItemsForRange(spaceId, from, to) {
      const singleRows = db
        .prepare(
          `SELECT id, date, title, time, color, notes, assignee, repeat, done, created_at
           FROM items
           WHERE space_id = ? AND repeat = 'none' AND date >= ? AND date <= ?`
        )
        .all(spaceId, from, to)
        .map((r) => ({ ...r, assignee: r.assignee || '', done: !!r.done }));

      const recurringRows = db
        .prepare(
          `SELECT id, date, title, time, color, notes, assignee, repeat, done, created_at
           FROM items
           WHERE space_id = ? AND repeat != 'none' AND date <= ?`
        )
        .all(spaceId, to);

      const compRows = db
        .prepare('SELECT item_id, date FROM item_completions WHERE date >= ? AND date <= ?')
        .all(from, to);
      const completedSet = new Set(compRows.map((c) => `${c.item_id}:${c.date}`));

      return { singleRows, recurringRows, completedSet };
    },
    async getAllItems(spaceId) {
      return db
        .prepare(
          'SELECT id, date, title, time, color, notes, assignee, repeat, done, created_at FROM items WHERE space_id = ? LIMIT 500'
        )
        .all(spaceId)
        .map((r) => ({ ...r, assignee: r.assignee || '', done: !!r.done }));
    },
    async createItem(spaceId, { date, title, time, color, notes, assignee, repeat, createdAt }) {
      const r = db
        .prepare(
          'INSERT INTO items(space_id, date, title, time, color, notes, assignee, repeat, done, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)'
        )
        .run(spaceId, date, title, time, color, notes, assignee, repeat, createdAt);
      return { id: Number(r.lastInsertRowid), date, title, time, color, notes, assignee, repeat, done: false, created_at: createdAt };
    },
    async getItem(spaceId, id) {
      const r = db.prepare('SELECT * FROM items WHERE id = ? AND space_id = ?').get(id, spaceId);
      return r ? { ...r, assignee: r.assignee || '', done: !!r.done } : null;
    },
    async setItemCompletion(itemId, date, done) {
      if (done) {
        db.prepare('INSERT OR IGNORE INTO item_completions(item_id, date) VALUES (?, ?)').run(itemId, date);
      } else {
        db.prepare('DELETE FROM item_completions WHERE item_id = ? AND date = ?').run(itemId, date);
      }
    },
    async updateItem(spaceId, id, { date, title, time, color, notes, assignee, repeat, done }) {
      db.prepare(
        'UPDATE items SET date = ?, title = ?, time = ?, color = ?, notes = ?, assignee = ?, repeat = ?, done = ? WHERE id = ? AND space_id = ?'
      ).run(date, title, time, color, notes, assignee, repeat, done ? 1 : 0, id, spaceId);
    },
    async deleteItem(spaceId, id) {
      db.prepare('DELETE FROM item_completions WHERE item_id = ?').run(id);
      db.prepare('DELETE FROM items WHERE id = ? AND space_id = ?').run(id, spaceId);
    },

    // Dates
    async listDates(spaceId) {
      return db
        .prepare(
          'SELECT id, title, category, month, day, year, recurring, notes, created_at FROM dates WHERE space_id = ? ORDER BY month ASC, day ASC, title ASC'
        )
        .all(spaceId)
        .map((r) => ({ ...r, recurring: !!r.recurring }));
    },
    async createDate(spaceId, { title, category, month, day, year, recurring, notes, createdAt }) {
      const r = db
        .prepare(
          'INSERT INTO dates(space_id, title, category, month, day, year, recurring, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .run(spaceId, title, category, month, day, year, recurring ? 1 : 0, notes, createdAt);
      return { id: Number(r.lastInsertRowid), title, category, month, day, year, recurring: !!recurring, notes, created_at: createdAt };
    },
    async getDate(spaceId, id) {
      const r = db.prepare('SELECT * FROM dates WHERE id = ? AND space_id = ?').get(id, spaceId);
      return r ? { ...r, recurring: !!r.recurring } : null;
    },
    async updateDate(spaceId, id, { title, category, month, day, year, recurring, notes }) {
      db.prepare(
        'UPDATE dates SET title = ?, category = ?, month = ?, day = ?, year = ?, recurring = ?, notes = ? WHERE id = ? AND space_id = ?'
      ).run(title, category, month, day, year, recurring ? 1 : 0, notes, id, spaceId);
    },
    async deleteDate(spaceId, id) {
      db.prepare('DELETE FROM dates WHERE id = ? AND space_id = ?').run(id, spaceId);
    },

    // Habits
    async listHabits(spaceId) {
      return db
        .prepare('SELECT id, name, icon, color, start_date, reset_history, created_at FROM habits WHERE space_id = ? ORDER BY created_at ASC, id ASC')
        .all(spaceId)
        .map(serializeHabit);
    },
    async createHabit(spaceId, { id, name, icon, color, startDate, createdAt }) {
      db.prepare(
        'INSERT INTO habits(id, space_id, name, icon, color, start_date, reset_history, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(id, spaceId, name, icon, color, startDate, '[]', createdAt);
      return { id, name, icon, color, startDate, resetHistory: [], created_at: createdAt };
    },
    async getHabit(spaceId, id) {
      const r = db.prepare('SELECT * FROM habits WHERE id = ? AND space_id = ?').get(id, spaceId);
      return r ? serializeHabit(r) : null;
    },
    async updateHabit(spaceId, id, { name, icon, color, startDate, resetHistory }) {
      db.prepare(
        'UPDATE habits SET name = ?, icon = ?, color = ?, start_date = ?, reset_history = ? WHERE id = ? AND space_id = ?'
      ).run(name, icon, color, startDate, JSON.stringify(resetHistory || []), id, spaceId);
    },
    async deleteHabit(spaceId, id) {
      db.prepare('DELETE FROM habits WHERE id = ? AND space_id = ?').run(id, spaceId);
    },

    // Routines
    async listRoutines(spaceId) {
      return db
        .prepare('SELECT id, title, icon, color, created_at FROM routines WHERE space_id = ? ORDER BY id ASC')
        .all(spaceId);
    },
    async getRoutineLogs(routineId, limit = 90) {
      return db
        .prepare('SELECT date FROM routine_logs WHERE routine_id = ? ORDER BY date DESC LIMIT ?')
        .all(routineId, limit)
        .map((l) => l.date);
    },
    async getRoutineLogsInRange(routineIds, from, to) {
      if (!routineIds.length) return [];
      const placeholders = routineIds.map(() => '?').join(',');
      return db
        .prepare(`SELECT routine_id, date FROM routine_logs WHERE routine_id IN (${placeholders}) AND date >= ? AND date <= ?`)
        .all(...routineIds, from, to);
    },
    async createRoutine(spaceId, { title, icon, color, createdAt }) {
      const r = db
        .prepare('INSERT INTO routines(space_id, title, icon, color, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(spaceId, title, icon, color, createdAt);
      return { id: Number(r.lastInsertRowid), title, icon, color, created_at: createdAt };
    },
    async getRoutine(spaceId, id) {
      return db.prepare('SELECT id, title, icon, color, created_at FROM routines WHERE id = ? AND space_id = ?').get(id, spaceId) || null;
    },
    async toggleRoutineLog(routineId, date) {
      const has = db.prepare('SELECT 1 FROM routine_logs WHERE routine_id = ? AND date = ?').get(routineId, date);
      if (has) {
        db.prepare('DELETE FROM routine_logs WHERE routine_id = ? AND date = ?').run(routineId, date);
        return false;
      }
      db.prepare('INSERT OR IGNORE INTO routine_logs(routine_id, date) VALUES (?, ?)').run(routineId, date);
      return true;
    },
    async updateRoutine(spaceId, id, { title, icon, color }) {
      db.prepare('UPDATE routines SET title = ?, icon = ?, color = ? WHERE id = ? AND space_id = ?')
        .run(title, icon, color, id, spaceId);
    },
    async deleteRoutine(spaceId, id) {
      db.prepare('DELETE FROM routine_logs WHERE routine_id = ?').run(id);
      db.prepare('DELETE FROM routines WHERE id = ? AND space_id = ?').run(id, spaceId);
    }
  };
}

async function createMongoStore(mongoUri) {
  const { MongoClient } = require('mongodb');
  const client = new MongoClient(mongoUri, {
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 10
  });
  await client.connect();
  const db = client.db();

  const counters = db.collection('counters');
  const users = db.collection('users');
  const sessions = db.collection('sessions');
  const spaces = db.collection('spaces');
  const spaceMembers = db.collection('space_members');
  const items = db.collection('items');
  const itemCompletions = db.collection('item_completions');
  const dates = db.collection('dates');
  const habits = db.collection('habits');
  const routines = db.collection('routines');
  const routineLogs = db.collection('routine_logs');

  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    users.createIndex({ id: 1 }, { unique: true }),
    sessions.createIndex({ token_hash: 1 }, { unique: true }),
    sessions.createIndex({ expiresAtDate: 1 }, { expireAfterSeconds: 0 }),
    spaces.createIndex({ id: 1 }, { unique: true }),
    spaces.createIndex({ invite_code: 1 }),
    spaceMembers.createIndex({ space_id: 1, user_id: 1 }, { unique: true }),
    spaceMembers.createIndex({ user_id: 1 }),
    items.createIndex({ space_id: 1, date: 1 }),
    items.createIndex({ id: 1 }, { unique: true }),
    itemCompletions.createIndex({ item_id: 1, date: 1 }, { unique: true }),
    dates.createIndex({ space_id: 1, month: 1, day: 1 }),
    dates.createIndex({ id: 1 }, { unique: true }),
    habits.createIndex({ space_id: 1, id: 1 }, { unique: true }),
    routines.createIndex({ space_id: 1, id: 1 }),
    routines.createIndex({ id: 1 }, { unique: true }),
    routineLogs.createIndex({ routine_id: 1, date: 1 }, { unique: true })
  ]);

  async function nextSeq(name) {
    const res = await counters.findOneAndUpdate(
      { _id: name },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: 'after' }
    );
    return Number(res.seq);
  }

  async function serializeSpace(doc, role) {
    const memberships = await spaceMembers.find({ space_id: String(doc.id) }).toArray();
    const uids = memberships.map((m) => m.user_id);
    const userDocs = uids.length ? await users.find({ id: { $in: uids } }).toArray() : [];
    const nameById = new Map(userDocs.map((u) => [u.id, u.name]));
    const joinedUsers = memberships
      .map((m) => ({ id: m.user_id, name: nameById.get(m.user_id) || 'User', role: m.role }))
      .sort((a, b) => (a.role === 'owner' ? -1 : b.role === 'owner' ? 1 : a.name.localeCompare(b.name, 'en')));

    return {
      id: doc.id,
      name: doc.name,
      color: doc.color,
      type: VALID_SPACE_TYPES.has(doc.type) ? doc.type : 'personal',
      members: Array.isArray(doc.members) ? doc.members : [],
      role,
      inviteCode: role === 'owner' ? doc.invite_code || null : null,
      joinedUsers,
      created_at: doc.created_at
    };
  }

  return {
    kind: 'mongodb',
    async close() {
      try { await client.close(); } catch { }
    },

    // Users & Sessions
    async countUsers() {
      return users.countDocuments();
    },
    async getUserByEmail(email) {
      return users.findOne({ email: String(email) }, { projection: { _id: 0 } });
    },
    async getUserById(userId) {
      return users.findOne({ id: Number(userId) }, { projection: { _id: 0 } });
    },
    async updateUserPassword(userId, passwordHash) {
      await users.updateOne({ id: Number(userId) }, { $set: { password_hash: String(passwordHash) } });
    },
    async createUser({ name, email, passwordHash, createdAt }) {
      const id = await nextSeq('users');
      await users.insertOne({ id, name: String(name), email: String(email), password_hash: String(passwordHash), created_at: createdAt });
      return { id, name, email };
    },
    async createSession({ tokenHash, userId, expiresAt, createdAt }) {
      await sessions.insertOne({
        token_hash: String(tokenHash),
        user_id: Number(userId),
        expires_at: Number(expiresAt),
        expiresAtDate: new Date(expiresAt),
        created_at: createdAt
      });
    },
    async getSessionUser(tokenHash) {
      const s = await sessions.findOne({ token_hash: String(tokenHash) });
      if (!s) return null;
      const u = await users.findOne({ id: Number(s.user_id) });
      if (!u) return null;
      return { id: u.id, name: u.name, email: u.email, expiresAt: s.expires_at };
    },
    async deleteSession(tokenHash) {
      await sessions.deleteOne({ token_hash: String(tokenHash) });
    },
    async deleteOtherSessions(userId, keepTokenHash) {
      await sessions.deleteMany({ user_id: Number(userId), token_hash: { $ne: String(keepTokenHash) } });
    },
    async purgeExpiredSessions(nowMs) {
      await sessions.deleteMany({ expires_at: { $lt: Number(nowMs) } });
    },

    // Spaces
    async claimLegacyDefaultSpace() {
      return false;
    },
    async inviteCodeExists(code) {
      return Boolean(await spaces.findOne({ invite_code: String(code) }, { projection: { _id: 1 } }));
    },
    async createSpace({ id, name, color, type, members, ownerId, inviteCode, createdAt }) {
      await spaces.insertOne({
        id: String(id),
        name: String(name),
        color: String(color),
        type: String(type),
        members: Array.isArray(members) ? members : [],
        owner_id: Number(ownerId),
        invite_code: String(inviteCode),
        created_at: createdAt
      });
      await spaceMembers.insertOne({
        space_id: String(id),
        user_id: Number(ownerId),
        role: 'owner',
        joined_at: createdAt
      });
    },
    async addSpaceMember(spaceId, userId, role, joinedAt) {
      await spaceMembers.updateOne(
        { space_id: String(spaceId), user_id: Number(userId) },
        { $setOnInsert: { space_id: String(spaceId), user_id: Number(userId), role: String(role), joined_at: joinedAt } },
        { upsert: true }
      );
    },
    async listUserSpaces(userId) {
      const mems = await spaceMembers.find({ user_id: Number(userId) }).toArray();
      if (!mems.length) return [];
      const roleMap = new Map(mems.map((m) => [m.space_id, m.role]));
      const spDocs = await spaces.find({ id: { $in: mems.map((m) => m.space_id) } }).sort({ created_at: 1 }).toArray();
      return Promise.all(spDocs.map((d) => serializeSpace(d, roleMap.get(d.id) || 'member')));
    },
    async getAuthorizedSpace(spaceId, userId) {
      const mem = await spaceMembers.findOne({ space_id: String(spaceId), user_id: Number(userId) });
      if (!mem) return null;
      const doc = await spaces.findOne({ id: String(spaceId) });
      if (!doc) return null;
      return serializeSpace(doc, mem.role);
    },
    async getSpaceIdByInviteCode(code) {
      const doc = await spaces.findOne({ invite_code: String(code) }, { projection: { id: 1 } });
      return doc ? doc.id : null;
    },
    async updateSpace(spaceId, { name, color, type, members }) {
      await spaces.updateOne(
        { id: String(spaceId) },
        { $set: { name: String(name), color: String(color), type: String(type), members: Array.isArray(members) ? members : [] } }
      );
    },
    async updateSpaceInviteCode(spaceId, inviteCode) {
      await spaces.updateOne({ id: String(spaceId) }, { $set: { invite_code: String(inviteCode) } });
    },
    async removeSpaceMember(spaceId, userId) {
      await spaceMembers.deleteOne({ space_id: String(spaceId), user_id: Number(userId) });
    },
    async deleteSpace(spaceId) {
      const sid = String(spaceId);
      const itemIds = (await items.find({ space_id: sid }, { projection: { id: 1 } }).toArray()).map((r) => r.id);
      if (itemIds.length) await itemCompletions.deleteMany({ item_id: { $in: itemIds } });
      const routineIds = (await routines.find({ space_id: sid }, { projection: { id: 1 } }).toArray()).map((r) => r.id);
      if (routineIds.length) await routineLogs.deleteMany({ routine_id: { $in: routineIds } });
      await Promise.all([
        items.deleteMany({ space_id: sid }),
        dates.deleteMany({ space_id: sid }),
        habits.deleteMany({ space_id: sid }),
        routines.deleteMany({ space_id: sid }),
        spaceMembers.deleteMany({ space_id: sid }),
        spaces.deleteOne({ id: sid })
      ]);
    },

    // Items
    async getItemsForRange(spaceId, from, to) {
      const singleRows = (await items.find({
        space_id: String(spaceId),
        repeat: 'none',
        date: { $gte: String(from), $lte: String(to) }
      }, { projection: { _id: 0 } }).toArray()).map((r) => ({ ...r, assignee: r.assignee || '', done: !!r.done }));

      const recurringRows = await items.find({
        space_id: String(spaceId),
        repeat: { $ne: 'none' },
        date: { $lte: String(to) }
      }, { projection: { _id: 0 } }).toArray();

      const recIds = recurringRows.map((r) => r.id);
      const compRows = recIds.length
        ? await itemCompletions.find({ item_id: { $in: recIds }, date: { $gte: String(from), $lte: String(to) } }).toArray()
        : [];
      const completedSet = new Set(compRows.map((c) => `${c.item_id}:${c.date}`));
      return { singleRows, recurringRows, completedSet };
    },
    async getAllItems(spaceId) {
      return (await items.find({ space_id: String(spaceId) }, { projection: { _id: 0 } }).limit(500).toArray())
        .map((r) => ({ ...r, assignee: r.assignee || '', done: !!r.done }));
    },
    async createItem(spaceId, { date, title, time, color, notes, assignee, repeat, createdAt }) {
      const id = await nextSeq('items');
      const doc = { id, space_id: String(spaceId), date, title, time, color, notes, assignee, repeat, done: false, created_at: createdAt };
      await items.insertOne(doc);
      return { id, date, title, time, color, notes, assignee, repeat, done: false, created_at: createdAt };
    },
    async getItem(spaceId, id) {
      const r = await items.findOne({ id: Number(id), space_id: String(spaceId) }, { projection: { _id: 0 } });
      return r ? { ...r, assignee: r.assignee || '', done: !!r.done } : null;
    },
    async setItemCompletion(itemId, date, done) {
      if (done) {
        await itemCompletions.updateOne(
          { item_id: Number(itemId), date: String(date) },
          { $setOnInsert: { item_id: Number(itemId), date: String(date) } },
          { upsert: true }
        );
      } else {
        await itemCompletions.deleteOne({ item_id: Number(itemId), date: String(date) });
      }
    },
    async updateItem(spaceId, id, { date, title, time, color, notes, assignee, repeat, done }) {
      await items.updateOne(
        { id: Number(id), space_id: String(spaceId) },
        { $set: { date, title, time, color, notes, assignee, repeat, done: !!done } }
      );
    },
    async deleteItem(spaceId, id) {
      await itemCompletions.deleteMany({ item_id: Number(id) });
      await items.deleteOne({ id: Number(id), space_id: String(spaceId) });
    },

    // Dates
    async listDates(spaceId) {
      return (await dates.find({ space_id: String(spaceId) }, { projection: { _id: 0 } }).sort({ month: 1, day: 1, title: 1 }).toArray())
        .map((r) => ({ ...r, recurring: !!r.recurring }));
    },
    async createDate(spaceId, { title, category, month, day, year, recurring, notes, createdAt }) {
      const id = await nextSeq('dates');
      await dates.insertOne({ id, space_id: String(spaceId), title, category, month, day, year, recurring: !!recurring, notes, created_at: createdAt });
      return { id, title, category, month, day, year, recurring: !!recurring, notes, created_at: createdAt };
    },
    async getDate(spaceId, id) {
      const r = await dates.findOne({ id: Number(id), space_id: String(spaceId) }, { projection: { _id: 0 } });
      return r ? { ...r, recurring: !!r.recurring } : null;
    },
    async updateDate(spaceId, id, { title, category, month, day, year, recurring, notes }) {
      await dates.updateOne(
        { id: Number(id), space_id: String(spaceId) },
        { $set: { title, category, month, day, year, recurring: !!recurring, notes } }
      );
    },
    async deleteDate(spaceId, id) {
      await dates.deleteOne({ id: Number(id), space_id: String(spaceId) });
    },

    // Habits
    async listHabits(spaceId) {
      return (await habits.find({ space_id: String(spaceId) }, { projection: { _id: 0 } }).sort({ created_at: 1, id: 1 }).toArray())
        .map((r) => ({
          id: r.id,
          name: r.name,
          icon: r.icon,
          color: r.color,
          startDate: r.startDate,
          resetHistory: Array.isArray(r.resetHistory) ? r.resetHistory : [],
          created_at: r.created_at
        }));
    },
    async createHabit(spaceId, { id, name, icon, color, startDate, createdAt }) {
      await habits.insertOne({ id: String(id), space_id: String(spaceId), name, icon, color, startDate, resetHistory: [], created_at: createdAt });
      return { id, name, icon, color, startDate, resetHistory: [], created_at: createdAt };
    },
    async getHabit(spaceId, id) {
      const r = await habits.findOne({ id: String(id), space_id: String(spaceId) }, { projection: { _id: 0 } });
      if (!r) return null;
      return { id: r.id, name: r.name, icon: r.icon, color: r.color, startDate: r.startDate, resetHistory: Array.isArray(r.resetHistory) ? r.resetHistory : [], created_at: r.created_at };
    },
    async updateHabit(spaceId, id, { name, icon, color, startDate, resetHistory }) {
      await habits.updateOne(
        { id: String(id), space_id: String(spaceId) },
        { $set: { name, icon, color, startDate, resetHistory: Array.isArray(resetHistory) ? resetHistory : [] } }
      );
    },
    async deleteHabit(spaceId, id) {
      await habits.deleteOne({ id: String(id), space_id: String(spaceId) });
    },

    // Routines
    async listRoutines(spaceId) {
      return routines.find({ space_id: String(spaceId) }, { projection: { _id: 0 } }).sort({ id: 1 }).toArray();
    },
    async getRoutineLogs(routineId, limit = 90) {
      return (await routineLogs.find({ routine_id: Number(routineId) }).sort({ date: -1 }).limit(limit).toArray()).map((l) => l.date);
    },
    async getRoutineLogsInRange(routineIds, from, to) {
      if (!routineIds.length) return [];
      return routineLogs.find({
        routine_id: { $in: routineIds.map(Number) },
        date: { $gte: String(from), $lte: String(to) }
      }, { projection: { _id: 0, routine_id: 1, date: 1 } }).toArray();
    },
    async createRoutine(spaceId, { title, icon, color, createdAt }) {
      const id = await nextSeq('routines');
      await routines.insertOne({ id, space_id: String(spaceId), title, icon, color, created_at: createdAt });
      return { id, title, icon, color, created_at: createdAt };
    },
    async getRoutine(spaceId, id) {
      return routines.findOne({ id: Number(id), space_id: String(spaceId) }, { projection: { _id: 0 } });
    },
    async toggleRoutineLog(routineId, date) {
      const existing = await routineLogs.findOne({ routine_id: Number(routineId), date: String(date) });
      if (existing) {
        await routineLogs.deleteOne({ routine_id: Number(routineId), date: String(date) });
        return false;
      }
      await routineLogs.insertOne({ routine_id: Number(routineId), date: String(date) });
      return true;
    },
    async updateRoutine(spaceId, id, { title, icon, color }) {
      await routines.updateOne({ id: Number(id), space_id: String(spaceId) }, { $set: { title, icon, color } });
    },
    async deleteRoutine(spaceId, id) {
      await routineLogs.deleteMany({ routine_id: Number(id) });
      await routines.deleteOne({ id: Number(id), space_id: String(spaceId) });
    }
  };
}

async function createStore({ mongoUri, dbPath }) {
  if (mongoUri) {
    return createMongoStore(mongoUri);
  }
  return createSqliteStore(dbPath);
}

module.exports = { createStore };
