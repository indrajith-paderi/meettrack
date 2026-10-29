import { getDb, newId, nowIso } from '../client';
import { EventItem } from '../../models/types';
import { getEntityTags, getEntityTagsBatch, setEntityTags } from './tags';

const ENTITY = 'event';

export type EventInput = Partial<Omit<EventItem, 'id' | 'createdAt' | 'updatedAt' | 'tags'>> & {
  tags?: string[];
};

export async function listEvents(search?: string): Promise<EventItem[]> {
  const db = await getDb();
  const rows = search
    ? await db.getAllAsync<any>(
        `SELECT * FROM events WHERE title LIKE ? OR location LIKE ? OR description LIKE ?
         ORDER BY date DESC`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
      )
    : await db.getAllAsync<any>('SELECT * FROM events ORDER BY date DESC');
  const tagMap = await getEntityTagsBatch(ENTITY, rows.map((r) => r.id));
  return rows.map((r) => rowToEvent(r, tagMap[r.id] ?? []));
}

export async function getEvent(id: string): Promise<EventItem | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM events WHERE id = ?', id);
  if (!row) return null;
  const tags = await getEntityTags(ENTITY, id);
  return rowToEvent(row, tags);
}

export async function createEvent(input: EventInput): Promise<EventItem> {
  const db = await getDb();
  const id = newId();
  const now = nowIso();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO events (id, title, description, date, location, contact_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      input.title ?? null,
      input.description ?? null,
      input.date ?? null,
      input.location ?? null,
      input.contactId ?? null,
      now,
      now,
    );
    if (input.tags?.length) await setEntityTags(ENTITY, id, input.tags);
  });
  return (await getEvent(id))!;
}

export async function updateEvent(id: string, input: EventInput): Promise<EventItem | null> {
  const db = await getDb();
  const existing = await getEvent(id);
  if (!existing) return null;
  const merged = { ...existing, ...input };
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE events SET title=?, description=?, date=?, location=?, contact_id=?, updated_at=? WHERE id=?`,
      merged.title ?? null,
      merged.description ?? null,
      merged.date ?? null,
      merged.location ?? null,
      merged.contactId ?? null,
      nowIso(),
      id,
    );
    if (input.tags) await setEntityTags(ENTITY, id, input.tags);
  });
  return getEvent(id);
}

export async function deleteEvent(id: string): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM events WHERE id = ?', id);
    await db.runAsync('DELETE FROM entity_tags WHERE entity_type = ? AND entity_id = ?', ENTITY, id);
  });
}

function rowToEvent(row: any, tags: string[]): EventItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    date: row.date,
    location: row.location,
    contactId: row.contact_id,
    tags,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
