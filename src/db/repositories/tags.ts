import { getDb, newId } from '../client';
import { Tag } from '../../models/types';

export async function listTags(): Promise<Tag[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>('SELECT * FROM tags ORDER BY name COLLATE NOCASE');
  return rows.map(rowToTag);
}

export async function findOrCreateTag(name: string, color?: string | null): Promise<Tag> {
  const trimmed = name.trim();
  const db = await getDb();
  const existing = await db.getFirstAsync<any>(
    'SELECT * FROM tags WHERE name = ? COLLATE NOCASE',
    trimmed,
  );
  if (existing) return rowToTag(existing);
  const id = newId();
  await db.runAsync('INSERT INTO tags (id, name, color) VALUES (?, ?, ?)', id, trimmed, color ?? null);
  return { id, name: trimmed, color: color ?? null };
}

export async function setEntityTags(
  entityType: string,
  entityId: string,
  tagNames: string[],
): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM entity_tags WHERE entity_type = ? AND entity_id = ?', entityType, entityId);
  for (const raw of tagNames) {
    const name = raw.trim();
    if (!name) continue;
    const tag = await findOrCreateTag(name);
    await db.runAsync(
      'INSERT OR IGNORE INTO entity_tags (tag_id, entity_type, entity_id) VALUES (?, ?, ?)',
      tag.id,
      entityType,
      entityId,
    );
  }
}

export async function getEntityTags(entityType: string, entityId: string): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT t.name as name FROM entity_tags et JOIN tags t ON t.id = et.tag_id
     WHERE et.entity_type = ? AND et.entity_id = ? ORDER BY t.name COLLATE NOCASE`,
    entityType,
    entityId,
  );
  return rows.map((r) => r.name as string);
}

export async function getEntityTagsBatch(
  entityType: string,
  entityIds: string[],
): Promise<Record<string, string[]>> {
  if (entityIds.length === 0) return {};
  const db = await getDb();
  const placeholders = entityIds.map(() => '?').join(',');
  const rows = await db.getAllAsync<any>(
    `SELECT et.entity_id as entityId, t.name as name FROM entity_tags et
     JOIN tags t ON t.id = et.tag_id
     WHERE et.entity_type = ? AND et.entity_id IN (${placeholders})`,
    entityType,
    ...entityIds,
  );
  const result: Record<string, string[]> = {};
  for (const id of entityIds) result[id] = [];
  for (const row of rows) {
    result[row.entityId] = result[row.entityId] ?? [];
    result[row.entityId].push(row.name);
  }
  return result;
}

export async function getTagUsageCounts(limit = 8): Promise<{ name: string; count: number }[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT t.name as name, COUNT(*) as count FROM entity_tags et
     JOIN tags t ON t.id = et.tag_id
     GROUP BY t.id ORDER BY count DESC, t.name COLLATE NOCASE LIMIT ?`,
    limit,
  );
  return rows.map((r) => ({ name: r.name as string, count: r.count as number }));
}

export async function entityIdsWithTag(entityType: string, tagName: string): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT et.entity_id as entityId FROM entity_tags et
     JOIN tags t ON t.id = et.tag_id
     WHERE et.entity_type = ? AND t.name = ? COLLATE NOCASE`,
    entityType,
    tagName,
  );
  return rows.map((r) => r.entityId as string);
}

function rowToTag(row: any): Tag {
  return { id: row.id, name: row.name, color: row.color ?? null };
}
