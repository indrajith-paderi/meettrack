import { getDb, nowIso } from '../client';
import { MeetingStatus, SummaryStats } from '../../models/types';

export async function getSummaryStats(): Promise<SummaryStats> {
  const db = await getDb();
  const totalEvents = (await db.getFirstAsync<any>('SELECT COUNT(*) as c FROM events'))?.c ?? 0;
  const totalMeetings = (await db.getFirstAsync<any>('SELECT COUNT(*) as c FROM meetings'))?.c ?? 0;
  const statusRows = await db.getAllAsync<any>(
    'SELECT status, COUNT(*) as c FROM meetings GROUP BY status',
  );
  const meetingsByStatus: Record<MeetingStatus, number> = {
    scheduled: 0,
    closed: 0,
    rescheduled: 0,
    followup: 0,
  };
  for (const row of statusRows) {
    meetingsByStatus[row.status as MeetingStatus] = row.c;
  }
  const totalNotes =
    (await db.getFirstAsync<any>('SELECT COUNT(*) as c FROM meeting_notes WHERE note IS NOT NULL AND note != ""'))
      ?.c ?? 0;
  const totalResolutions =
    (
      await db.getFirstAsync<any>(
        'SELECT COUNT(*) as c FROM meeting_notes WHERE resolution IS NOT NULL AND resolution != ""',
      )
    )?.c ?? 0;
  const upcomingFollowups =
    (
      await db.getFirstAsync<any>(
        'SELECT COUNT(*) as c FROM meeting_notes WHERE next_followup_date IS NOT NULL AND next_followup_date >= ?',
        nowIso(),
      )
    )?.c ?? 0;

  return { totalEvents, totalMeetings, meetingsByStatus, totalNotes, totalResolutions, upcomingFollowups };
}
