import { getDb, newId, nowIso } from '../client';
import { Contact } from '../../models/types';
import { getEntityTags, getEntityTagsBatch, setEntityTags, entityIdsWithTag } from './tags';
import { phoneDigits, phoneNumbersMatch } from '../../utils/phone';

const ENTITY = 'contact';

export type ContactInput = Partial<Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'tags'>> & {
  tags?: string[];
};

export async function listContacts(opts?: { search?: string; locationId?: string }): Promise<Contact[]> {
  const db = await getDb();
  const clauses: string[] = [];
  const params: any[] = [];
  if (opts?.search) {
    clauses.push('(name LIKE ? OR phone1 LIKE ?)');
    params.push(`%${opts.search}%`, `%${opts.search}%`);
  }
  if (opts?.locationId) {
    clauses.push('location_id = ?');
    params.push(opts.locationId);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM contacts ${where} ORDER BY name COLLATE NOCASE`,
    ...params,
  );
  const tagMap = await getEntityTagsBatch(ENTITY, rows.map((r) => r.id));
  return rows.map((r) => rowToContact(r, tagMap[r.id] ?? []));
}

export async function getContact(id: string): Promise<Contact | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM contacts WHERE id = ?', id);
  if (!row) return null;
  const tags = await getEntityTags(ENTITY, id);
  return rowToContact(row, tags);
}

export async function createContact(input: ContactInput): Promise<Contact> {
  const db = await getDb();
  const id = newId();
  const now = nowIso();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO contacts (id, name, location_id, department_id, position_id, phone1, phone2, phone3, phone_tag1, phone_tag2, phone_tag3, email, lat, lng, photo_uri, phone_contact_id, phone1_digits, phone2_digits, phone3_digits, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      input.name ?? null,
      input.locationId ?? null,
      input.departmentId ?? null,
      input.positionId ?? null,
      input.phone1 ?? null,
      input.phone2 ?? null,
      input.phone3 ?? null,
      input.phoneTag1 ?? null,
      input.phoneTag2 ?? null,
      input.phoneTag3 ?? null,
      input.email ?? null,
      input.lat ?? null,
      input.lng ?? null,
      input.photoUri ?? null,
      input.phoneContactId ?? null,
      input.phone1 ? phoneDigits(input.phone1) : null,
      input.phone2 ? phoneDigits(input.phone2) : null,
      input.phone3 ? phoneDigits(input.phone3) : null,
      now,
      now,
    );
    if (input.tags?.length) await setEntityTags(ENTITY, id, input.tags);
  });
  return (await getContact(id))!;
}

export async function updateContact(id: string, input: ContactInput): Promise<Contact | null> {
  const db = await getDb();
  const existing = await getContact(id);
  if (!existing) return null;
  const merged = { ...existing, ...input };
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE contacts SET name=?, location_id=?, department_id=?, position_id=?, phone1=?, phone2=?, phone3=?, phone_tag1=?, phone_tag2=?, phone_tag3=?, email=?, lat=?, lng=?, photo_uri=?, phone_contact_id=?, phone1_digits=?, phone2_digits=?, phone3_digits=?, updated_at=? WHERE id=?`,
      merged.name ?? null,
      merged.locationId ?? null,
      merged.departmentId ?? null,
      merged.positionId ?? null,
      merged.phone1 ?? null,
      merged.phone2 ?? null,
      merged.phone3 ?? null,
      merged.phoneTag1 ?? null,
      merged.phoneTag2 ?? null,
      merged.phoneTag3 ?? null,
      merged.email ?? null,
      merged.lat ?? null,
      merged.lng ?? null,
      merged.photoUri ?? null,
      merged.phoneContactId ?? null,
      merged.phone1 ? phoneDigits(merged.phone1) : null,
      merged.phone2 ? phoneDigits(merged.phone2) : null,
      merged.phone3 ? phoneDigits(merged.phone3) : null,
      nowIso(),
      id,
    );
    if (input.tags) await setEntityTags(ENTITY, id, input.tags);
  });
  return getContact(id);
}

export async function deleteContact(id: string): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM contacts WHERE id = ?', id);
    await db.runAsync('DELETE FROM entity_tags WHERE entity_type = ? AND entity_id = ?', ENTITY, id);
  });
}

export async function contactsByTag(tagName: string): Promise<string[]> {
  return entityIdsWithTag(ENTITY, tagName);
}

/** Finds an existing contact that already has this phone number (on any of its 3 slots). */
export async function findContactByPhone(
  phone: string,
  excludeId?: string,
): Promise<{ id: string; name: string | null } | null> {
  const db = await getDb();
  const digits = phoneDigits(phone);
  if (digits) {
    // Common case: the number was saved in the same format. phone1/2/3_digits are
    // indexed, so this is a point lookup instead of a full-table scan.
    const exact = await db.getAllAsync<any>(
      `SELECT id, name FROM contacts WHERE phone1_digits = ? OR phone2_digits = ? OR phone3_digits = ?`,
      digits,
      digits,
      digits,
    );
    const hit = exact.find((row) => !excludeId || row.id !== excludeId);
    if (hit) return { id: hit.id, name: hit.name };
  }
  // Rare case: the same number saved with/without a country code prefix. That's a
  // variable-length suffix match no index can serve, so fall back to a full scan.
  const rows = await db.getAllAsync<any>('SELECT id, name, phone1, phone2, phone3 FROM contacts');
  for (const row of rows) {
    if (excludeId && row.id === excludeId) continue;
    for (const p of [row.phone1, row.phone2, row.phone3]) {
      if (p && phoneNumbersMatch(p, phone)) return { id: row.id, name: row.name };
    }
  }
  return null;
}

export async function getImportedPhoneContactIds(): Promise<Set<string>> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    'SELECT phone_contact_id FROM contacts WHERE phone_contact_id IS NOT NULL',
  );
  return new Set(rows.map((r) => r.phone_contact_id as string));
}

function rowToContact(row: any, tags: string[]): Contact {
  return {
    id: row.id,
    name: row.name,
    locationId: row.location_id,
    departmentId: row.department_id,
    positionId: row.position_id,
    phone1: row.phone1,
    phone2: row.phone2,
    phone3: row.phone3,
    phoneTag1: row.phone_tag1,
    phoneTag2: row.phone_tag2,
    phoneTag3: row.phone_tag3,
    email: row.email,
    lat: row.lat,
    lng: row.lng,
    photoUri: row.photo_uri,
    phoneContactId: row.phone_contact_id,
    tags,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
