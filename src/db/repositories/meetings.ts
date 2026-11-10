import { getDb, newId, nowIso } from '../client';
import { Attendee, Meeting, MeetingMode, MeetingReminder, MeetingStatus } from '../../models/types';
import { getEntityTags, getEntityTagsBatch, setEntityTags } from './tags';
import { getRemindersBatch, getRemindersForMeeting, replaceReminders } from './reminders';

const ENTITY = 'meeting';

export type MeetingInput = Partial<
  Omit<Meeting, 'id' | 'createdAt' | 'updatedAt' | 'tags' | 'attendees' | 'reminders'>
> & {
  tags?: string[];
  attendees?: Attendee[];
};

export async function listMeetings(opts?: {
  status?: MeetingStatus;
  locationId?: string;
  contactId?: string;
  search?: string;
  datetimeFrom?: string;
  datetimeTo?: string;
}): Promise<Meeting[]> {
  const db = await getDb();
  const clauses: string[] = [];
  const params: any[] = [];
  if (opts?.status) {
    clauses.push('status = ?');
    params.push(opts.status);
  }
  if (opts?.locationId) {
    clauses.push('location_id = ?');
    params.push(opts.locationId);
  }
  if (opts?.contactId) {
    clauses.push('contact_id = ?');
    params.push(opts.contactId);
  }
  if (opts?.search) {
    clauses.push('(title LIKE ? OR place LIKE ?)');
    params.push(`%${opts.search}%`, `%${opts.search}%`);
  }
  if (opts?.datetimeFrom) {
    clauses.push('datetime >= ?');
    params.push(opts.datetimeFrom);
  }
  if (opts?.datetimeTo) {
    clauses.push('datetime < ?');
    params.push(opts.datetimeTo);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM meetings ${where} ORDER BY datetime DESC`,
    ...params,
  );
  const tagMap = await getEntityTagsBatch(ENTITY, rows.map((r) => r.id));
  const reminderMap = await getRemindersBatch(rows.map((r) => r.id));
  return rows.map((r) => rowToMeeting(r, tagMap[r.id] ?? [], reminderMap[r.id] ?? []));
}

export async function getMeeting(id: string): Promise<Meeting | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM meetings WHERE id = ?', id);
  if (!row) return null;
  const tags = await getEntityTags(ENTITY, id);
  const reminders = await getRemindersForMeeting(id);
  return rowToMeeting(row, tags, reminders);
}

export async function getMeetingChain(id: string): Promise<Meeting[]> {
  // Walks backward through parentMeetingId to build the full chain, oldest first.
  // Done as one recursive CTE plus two batched tag/reminder fetches, instead of
  // walking hop-by-hop and re-querying each meeting's row/tags/reminders individually.
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `WITH RECURSIVE chain(id, depth) AS (
       SELECT id, 0 FROM meetings WHERE id = ?
       UNION ALL
       SELECT m.parent_meeting_id, chain.depth + 1
       FROM meetings m JOIN chain ON m.id = chain.id
       WHERE m.parent_meeting_id IS NOT NULL
     )
     SELECT meetings.* FROM meetings JOIN chain ON meetings.id = chain.id
     ORDER BY chain.depth DESC`,
    id,
  );
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const tagMap = await getEntityTagsBatch(ENTITY, ids);
  const reminderMap = await getRemindersBatch(ids);
  return rows.map((r) => rowToMeeting(r, tagMap[r.id] ?? [], reminderMap[r.id] ?? []));
}

export async function getUpcomingMeetings(limit = 50): Promise<Meeting[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM meetings WHERE status = 'scheduled' AND datetime >= ? ORDER BY datetime ASC LIMIT ?`,
    nowIso(),
    limit,
  );
  const tagMap = await getEntityTagsBatch(ENTITY, rows.map((r) => r.id));
  const reminderMap = await getRemindersBatch(rows.map((r) => r.id));
  return rows.map((r) => rowToMeeting(r, tagMap[r.id] ?? [], reminderMap[r.id] ?? []));
}

export async function createMeeting(input: MeetingInput): Promise<Meeting> {
  const db = await getDb();
  const id = newId();
  const now = nowIso();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO meetings (id, title, location_id, contact_id, datetime, place, mode, status, parent_meeting_id, attendees_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      input.title ?? null,
      input.locationId ?? null,
      input.contactId ?? null,
      input.datetime ?? null,
      input.place ?? null,
      (input.mode as MeetingMode) ?? null,
      input.status ?? 'scheduled',
      input.parentMeetingId ?? null,
      JSON.stringify(input.attendees ?? []),
      now,
      now,
    );
    if (input.tags?.length) await setEntityTags(ENTITY, id, input.tags);
  });
  return (await getMeeting(id))!;
}

export async function updateMeeting(id: string, input: MeetingInput): Promise<Meeting | null> {
  const db = await getDb();
  const existing = await getMeeting(id);
  if (!existing) return null;
  const merged = { ...existing, ...input };
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE meetings SET title=?, location_id=?, contact_id=?, datetime=?, place=?, mode=?, status=?, parent_meeting_id=?, attendees_json=?, updated_at=? WHERE id=?`,
      merged.title ?? null,
      merged.locationId ?? null,
      merged.contactId ?? null,
      merged.datetime ?? null,
      merged.place ?? null,
      merged.mode ?? null,
      merged.status ?? 'scheduled',
      merged.parentMeetingId ?? null,
      JSON.stringify(input.attendees ?? merged.attendees ?? []),
      nowIso(),
      id,
    );
    if (input.tags) await setEntityTags(ENTITY, id, input.tags);
  });
  return getMeeting(id);
}

/** Closes a meeting, optionally creating a follow-up/rescheduled child meeting chained to it. */
export async function closeMeeting(
  id: string,
  outcome: 'closed' | 'rescheduled' | 'followup',
  nextMeeting?: Partial<MeetingInput>,
): Promise<{ meeting: Meeting; next: Meeting | null }> {
  const meeting = await updateMeeting(id, { status: outcome });
  if (!meeting) throw new Error('Meeting not found');
  let next: Meeting | null = null;
  if (nextMeeting && (outcome === 'rescheduled' || outcome === 'followup')) {
    next = await createMeeting({
      ...nextMeeting,
      title: nextMeeting.title ?? meeting.title,
      locationId: nextMeeting.locationId ?? meeting.locationId,
      contactId: nextMeeting.contactId ?? meeting.contactId,
      place: nextMeeting.place ?? meeting.place,
      mode: nextMeeting.mode ?? meeting.mode,
      attendees: nextMeeting.attendees ?? meeting.attendees,
      tags: nextMeeting.tags ?? meeting.tags,
      parentMeetingId: meeting.id,
      status: 'scheduled',
    });
    if (meeting.reminders.length) {
      await replaceReminders(next.id, meeting.reminders.map((r) => r.offsetMinutes));
      next = await getMeeting(next.id);
    }
  }
  return { meeting, next };
}

export async function deleteMeeting(id: string): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    // meeting_notes and meeting_reminders both declare ON DELETE CASCADE on
    // meeting_id (and PRAGMA foreign_keys is on), so deleting the meeting row
    // already removes them; entity_tags has no FK to meetings, so that one still
    // needs an explicit delete.
    await db.runAsync('DELETE FROM meetings WHERE id = ?', id);
    await db.runAsync('DELETE FROM entity_tags WHERE entity_type = ? AND entity_id = ?', ENTITY, id);
  });
}

function rowToMeeting(row: any, tags: string[], reminders: MeetingReminder[]): Meeting {
  let attendees: Attendee[] = [];
  try {
    attendees = row.attendees_json ? JSON.parse(row.attendees_json) : [];
  } catch {
    attendees = [];
  }
  return {
    id: row.id,
    title: row.title,
    locationId: row.location_id,
    contactId: row.contact_id,
    datetime: row.datetime,
    place: row.place,
    mode: row.mode,
    status: row.status,
    parentMeetingId: row.parent_meeting_id,
    attendees,
    tags,
    reminders,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
