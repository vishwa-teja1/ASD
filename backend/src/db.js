import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';

const { Pool } = pg;

let pool = null;
let sqliteDb = null;

export function isPostgres() {
  return Boolean(process.env.DATABASE_URL);
}

export async function initDb() {
  if (isPostgres()) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    });
    return;
  }

  const dbPath = process.env.SQLITE_PATH || './data/asd_local.sqlite';
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  sqliteDb = new DatabaseSync(dbPath);
  sqliteDb.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS user_preferences (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      text_size TEXT NOT NULL DEFAULT 'medium',
      theme TEXT NOT NULL DEFAULT 'light',
      accessibility_settings TEXT NOT NULL DEFAULT '{"reducedMotion":false,"screenReaderHints":true}',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS routines (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      scheduled_time TEXT NOT NULL,
      icon TEXT DEFAULT 'calendar',
      completion_status INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      routine_id TEXT REFERENCES routines(id) ON DELETE CASCADE,
      task_name TEXT NOT NULL,
      completion_status INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS screening_records (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      consent_status INTEGER NOT NULL CHECK (consent_status = 1),
      model_version TEXT NOT NULL,
      screening_date TEXT NOT NULL DEFAULT (datetime('now')),
      result_reference TEXT NOT NULL
    );
  `);
}

function toSqliteQuery(sql) {
  return sql.replace(/\$\d+/g, '?');
}

export async function query(sql, params = []) {
  if (isPostgres()) {
    const res = await pool.query(sql, params);
    return res.rows;
  }

  const stmt = sqliteDb.prepare(toSqliteQuery(sql));
  const normalizedParams = params.map((p) => {
    if (typeof p === 'boolean') return p ? 1 : 0;
    if (p !== null && typeof p === 'object') return JSON.stringify(p);
    return p;
  });

  const upper = sql.trim().toUpperCase();
  if (upper.startsWith('SELECT') || upper.includes('RETURNING')) {
    return stmt.all(...normalizedParams);
  }
  stmt.run(...normalizedParams);
  return [];
}

export async function closeDb() {
  if (pool) {
    await pool.end();
    pool = null;
  }
  if (sqliteDb) {
    sqliteDb.close();
    sqliteDb = null;
  }
}
