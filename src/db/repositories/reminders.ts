import { getDb, newId, nowIso } from '../client';
import { MeetingReminder } from '../../models/types';

export const MAX_REMINDERS_PER_MEETING = 3;

export async function getRemindersForMeeting(meetingId: string): Promise<MeetingReminder[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM meeting_reminders WHERE meeting_id = ? ORDER BY offset_minutes ASC',
    meetingId,
  );
  return rows.map(rowToReminder);
}

export async function getRemindersBatch(meetingIds: string[]): Promise<Record<string, MeetingReminder[]>> {
  if (meetingIds.length === 0) return {};
  const db = await getDb();
  const placeholders = meetingIds.map(() => '?').join(',');
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM meeting_reminders WHERE meeting_id IN (${placeholders}) ORDER BY offset_minutes ASC`,
    ...meetingIds,
  );
  const result: Record<string, MeetingReminder[]> = {};
  for (const id of meetingIds) result[id] = [];
  for (const row of rows) {
    const reminder = rowToReminder(row);
    result[reminder.meetingId] = result[reminder.meetingId] ?? [];
    result[reminder.meetingId].push(reminder);
  }
  return result;
}

/** Replaces all reminders for a meeting with this new set of offsets (minutes before). */
export async function replaceReminders(meetingId: string, offsetsMinutes: number[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM meeting_reminders WHERE meeting_id = ?', meetingId);
    const now = nowIso();
    for (const offset of offsetsMinutes.slice(0, MAX_REMINDERS_PER_MEETING)) {
      await db.runAsync(
        'INSERT INTO meeting_reminders (id, meeting_id, offset_minutes, notification_id, created_at) VALUES (?, ?, ?, ?, ?)',
        newId(),
        meetingId,
        offset,
        null,
        now,
      );
    }
  });
}

export async function setReminderNotificationId(reminderId: string, notificationId: string | null): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE meeting_reminders SET notification_id = ? WHERE id = ?', notificationId, reminderId);
}

function rowToReminder(row: any): MeetingReminder {
  return {
    id: row.id,
    meetingId: row.meeting_id,
    offsetMinutes: row.offset_minutes,
    notificationId: row.notification_id,
    createdAt: row.created_at,
  };
}
