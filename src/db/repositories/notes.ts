import { getDb, newId, nowIso } from '../client';
import { MeetingNote } from '../../models/types';

export type NoteInput = {
  note?: string | null;
  resolution?: string | null;
  nextFollowupDate?: string | null;
};

export async function listNotesForMeeting(meetingId: string): Promise<MeetingNote[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM meeting_notes WHERE meeting_id = ? ORDER BY created_at DESC',
    meetingId,
  );
  return rows.map(rowToNote);
}

export async function addNote(meetingId: string, input: NoteInput): Promise<MeetingNote> {
  const db = await getDb();
  const id = newId();
  const now = nowIso();
  await db.runAsync(
    `INSERT INTO meeting_notes (id, meeting_id, note, resolution, next_followup_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    id,
    meetingId,
    input.note ?? null,
    input.resolution ?? null,
    input.nextFollowupDate ?? null,
    now,
  );
  return { id, meetingId, note: input.note ?? null, resolution: input.resolution ?? null, nextFollowupDate: input.nextFollowupDate ?? null, createdAt: now };
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM meeting_notes WHERE id = ?', id);
}

export async function allUpcomingFollowups(): Promise<MeetingNote[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM meeting_notes WHERE next_followup_date IS NOT NULL AND next_followup_date >= ? ORDER BY next_followup_date ASC`,
    nowIso(),
  );
  return rows.map(rowToNote);
}

function rowToNote(row: any): MeetingNote {
  return {
    id: row.id,
    meetingId: row.meeting_id,
    note: row.note,
    resolution: row.resolution,
    nextFollowupDate: row.next_followup_date,
    createdAt: row.created_at,
  };
}
