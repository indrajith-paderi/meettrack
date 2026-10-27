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
}

export function newId(): string {
  // Lightweight unique id, avoids pulling in a UUID polyfill.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
