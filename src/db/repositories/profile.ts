import { getDb, nowIso } from '../client';
import { Profile } from '../../models/types';

export async function getProfile(): Promise<Profile | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM profile WHERE id = 1');
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    photoUri: row.photo_uri,
    createdAt: row.created_at,
  };
}

export async function saveProfile(input: {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  photoUri?: string | null;
}): Promise<Profile> {
  const db = await getDb();
  const existing = await getProfile();
  const now = nowIso();
  if (existing) {
    await db.runAsync(
      'UPDATE profile SET name=?, phone=?, email=?, photo_uri=? WHERE id = 1',
      input.name ?? existing.name,
      input.phone ?? existing.phone,
      input.email ?? existing.email,
      input.photoUri ?? existing.photoUri,
    );
  } else {
    await db.runAsync(
      'INSERT INTO profile (id, name, phone, email, photo_uri, created_at) VALUES (1, ?, ?, ?, ?, ?)',
      input.name ?? null,
      input.phone ?? null,
      input.email ?? null,
      input.photoUri ?? null,
      now,
    );
  }
  return (await getProfile())!;
}
