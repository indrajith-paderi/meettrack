import { getDb, newId, nowIso } from '../client';
import { LocationType } from '../../models/types';

export async function listLocationTypes(): Promise<LocationType[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>('SELECT * FROM location_types ORDER BY name COLLATE NOCASE');
  return rows.map(rowToLocationType);
}

export async function getLocationType(id: string): Promise<LocationType | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM location_types WHERE id = ?', id);
  return row ? rowToLocationType(row) : null;
}

export async function findOrCreateLocationType(name: string): Promise<LocationType> {
  const trimmed = name.trim();
  const db = await getDb();
  const existing = await db.getFirstAsync<any>('SELECT * FROM location_types WHERE name = ? COLLATE NOCASE', trimmed);
  if (existing) return rowToLocationType(existing);
  const id = newId();
  await db.runAsync('INSERT INTO location_types (id, name, created_at) VALUES (?, ?, ?)', id, trimmed, nowIso());
  return { id, name: trimmed };
}

export async function renameLocationType(id: string, name: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE location_types SET name = ? WHERE id = ?', name.trim(), id);
}

export async function deleteLocationType(id: string): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE locations SET location_type_id = NULL WHERE location_type_id = ?', id);
    await db.runAsync('DELETE FROM location_types WHERE id = ?', id);
  });
}

function rowToLocationType(row: any): LocationType {
  return { id: row.id, name: row.name };
}
