import { getDb, newId, nowIso } from '../client';
import { LocationItem } from '../../models/types';

export type LocationInput = Partial<Omit<LocationItem, 'id' | 'createdAt' | 'updatedAt'>>;

export async function listLocations(search?: string): Promise<LocationItem[]> {
  const db = await getDb();
  const rows = search
    ? await db.getAllAsync<any>(
        `SELECT * FROM locations WHERE name LIKE ? OR state LIKE ? OR district LIKE ?
         ORDER BY name COLLATE NOCASE`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
      )
    : await db.getAllAsync<any>('SELECT * FROM locations ORDER BY name COLLATE NOCASE');
  return rows.map(rowToLocation);
}

export async function getLocation(id: string): Promise<LocationItem | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM locations WHERE id = ?', id);
  return row ? rowToLocation(row) : null;
}

export async function createLocation(input: LocationInput): Promise<LocationItem> {
  const db = await getDb();
  const id = newId();
  const now = nowIso();
  await db.runAsync(
    `INSERT INTO locations (id, name, location_type_id, lat, lng, state, district, note, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.name ?? null,
    input.locationTypeId ?? null,
    input.lat ?? null,
    input.lng ?? null,
    input.state ?? null,
    input.district ?? null,
    input.note ?? null,
    now,
    now,
  );
  return (await getLocation(id))!;
}

export async function updateLocation(id: string, input: LocationInput): Promise<LocationItem | null> {
  const db = await getDb();
  const existing = await getLocation(id);
  if (!existing) return null;
  const merged = { ...existing, ...input };
  await db.runAsync(
    `UPDATE locations SET name=?, location_type_id=?, lat=?, lng=?, state=?, district=?, note=?, updated_at=? WHERE id=?`,
    merged.name ?? null,
    merged.locationTypeId ?? null,
    merged.lat ?? null,
    merged.lng ?? null,
    merged.state ?? null,
    merged.district ?? null,
    merged.note ?? null,
    nowIso(),
    id,
  );
  return getLocation(id);
}

export async function deleteLocation(id: string): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE contacts SET location_id = NULL WHERE location_id = ?', id);
    await db.runAsync('UPDATE meetings SET location_id = NULL WHERE location_id = ?', id);
    await db.runAsync('DELETE FROM locations WHERE id = ?', id);
  });
}

function rowToLocation(row: any): LocationItem {
  return {
    id: row.id,
    name: row.name,
    locationTypeId: row.location_type_id,
    lat: row.lat,
    lng: row.lng,
    state: row.state,
    district: row.district,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
