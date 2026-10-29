import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL } from './schema';

const DB_NAME = 'meettrack.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync(CREATE_TABLES_SQL);
  await runMigrations(db);
  dbInstance = db;
  return db;
}

// Columns added after the initial schema. CREATE TABLE IF NOT EXISTS won't add
// these to a database that already exists on someone's device, so patch it here.
const ADDED_COLUMNS: Array<{ table: string; column: string; definition: string }> = [
  { table: 'contacts', column: 'phone_contact_id', definition: 'TEXT' },
];

async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  for (const { table, column, definition } of ADDED_COLUMNS) {
    const columns = await db.getAllAsync<any>(`PRAGMA table_info(${table})`);
    const exists = columns.some((c) => c.name === column);
    if (!exists) {
      await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
  }
  await migrateLegacyReminders(db);
}

// Meetings used to carry a single reminder_minutes_before column. Reminders are now
// rows in meeting_reminders (up to 3 per meeting), so move any old value over once.
async function migrateLegacyReminders(db: SQLite.SQLiteDatabase): Promise<void> {
  const legacy = await db.getAllAsync<any>(
    `SELECT id, reminder_minutes_before, notification_id FROM meetings
     WHERE reminder_minutes_before IS NOT NULL
     AND id NOT IN (SELECT DISTINCT meeting_id FROM meeting_reminders)`,
  );
  for (const row of legacy) {
    await db.runAsync(
      'INSERT INTO meeting_reminders (id, meeting_id, offset_minutes, notification_id, created_at) VALUES (?, ?, ?, ?, ?)',
      newId(),
      row.id,
      row.reminder_minutes_before,
      row.notification_id,
      nowIso(),
    );
  }
}

export function newId(): string {
  // Lightweight unique id, avoids pulling in a UUID polyfill.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
