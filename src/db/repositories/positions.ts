import { getDb, newId, nowIso } from '../client';
import { Position } from '../../models/types';

export async function listPositions(): Promise<Position[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>('SELECT * FROM positions ORDER BY name COLLATE NOCASE');
  return rows.map(rowToPosition);
}

export async function getPosition(id: string): Promise<Position | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM positions WHERE id = ?', id);
  return row ? rowToPosition(row) : null;
}

export async function findOrCreatePosition(name: string): Promise<Position> {
  const trimmed = name.trim();
  const db = await getDb();
  const existing = await db.getFirstAsync<any>('SELECT * FROM positions WHERE name = ? COLLATE NOCASE', trimmed);
  if (existing) return rowToPosition(existing);
  const id = newId();
  await db.runAsync('INSERT INTO positions (id, name, created_at) VALUES (?, ?, ?)', id, trimmed, nowIso());
  return { id, name: trimmed };
}

export async function renamePosition(id: string, name: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE positions SET name = ? WHERE id = ?', name.trim(), id);
}

export async function deletePosition(id: string): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE contacts SET position_id = NULL WHERE position_id = ?', id);
    await db.runAsync('DELETE FROM positions WHERE id = ?', id);
  });
}

function rowToPosition(row: any): Position {
  return { id: row.id, name: row.name };
}
