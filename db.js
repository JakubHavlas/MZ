import Database from 'better-sqlite3'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DB_PATH = join(__dirname, 'data.db')

const db = new Database(DB_PATH)

db.pragma('journal_mode = WAL')

db.exec(`
  CREATE TABLE IF NOT EXISTS questions (
    id        TEXT NOT NULL,
    subject   TEXT NOT NULL,
    section   TEXT,
    topic     TEXT,
    description TEXT,
    confidence TEXT DEFAULT '?',
    learned   TEXT DEFAULT '',
    PRIMARY KEY (id, subject)
  );

  CREATE TABLE IF NOT EXISTS calendar (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`)

export default db
