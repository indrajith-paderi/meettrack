import { Linking, Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Meeting, MeetingNote, Contact, MeetingStatus } from '../models/types';
import dayjs from 'dayjs';

/** Opens WhatsApp directly with the text pre-filled (works even without a specific contact). */
export async function shareTextToWhatsApp(text: string): Promise<void> {
  const url = `whatsapp://send?text=${encodeURIComponent(text)}`;
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
    return;
  }
  // Fallback to the native share sheet (lets the user pick WhatsApp or anything else).
  await shareTextGeneric(text);
}

/** Opens a WhatsApp chat with a specific number directly (not a generic share). */
export function openWhatsAppChat(phoneNumber: string): Promise<void> {
  const digits = phoneNumber.replace(/[^0-9]/g, '');
  return Linking.openURL(`https://wa.me/${digits}`);
}

export async function shareTextGeneric(text: string): Promise<void> {
  const fileUri = `${FileSystem.cacheDirectory}share-${Date.now()}.txt`;
  await FileSystem.writeAsStringAsync(fileUri, text, { encoding: FileSystem.EncodingType.UTF8 });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, { mimeType: 'text/plain', dialogTitle: 'Share' });
  }
}

export function buildMeetingShareText(
  meeting: Meeting,
  notes: MeetingNote[],
  contact?: Contact | null,
): string {
  const lines: string[] = [];
  lines.push(`*${meeting.title || 'Meeting'}*`);
  if (meeting.datetime) lines.push(dayjs(meeting.datetime).format('ddd, DD MMM YYYY · hh:mm A'));
  if (meeting.place) lines.push(`Place: ${meeting.place}`);
  if (meeting.mode) lines.push(`Mode: ${meeting.mode}`);
  if (contact?.name) lines.push(`With: ${contact.name}`);
  if (meeting.attendees?.length) {
    lines.push(`Attendees: ${meeting.attendees.map((a) => a.name).join(', ')}`);
  }
  lines.push(`Status: ${meeting.status}`);
  if (meeting.tags?.length) lines.push(`Tags: ${meeting.tags.join(', ')}`);
  if (notes.length) {
    lines.push('');
    lines.push('*Notes & Resolutions*');
    for (const n of notes) {
      if (n.note) lines.push(`- Note: ${n.note}`);
      if (n.resolution) lines.push(`- Resolution: ${n.resolution}`);
      if (n.nextFollowupDate) {
        lines.push(`- Next follow-up: ${dayjs(n.nextFollowupDate).format('DD MMM YYYY')}`);
      }
    }
  }
  return lines.join('\n');
}

const STATUS_LABELS: Record<MeetingStatus, string> = {
  scheduled: 'Scheduled',
  closed: 'Closed',
  rescheduled: 'Rescheduled',
  followup: 'Follow-up',
};

/** Builds a WhatsApp-friendly rundown of just today's schedule: how many meetings, their
 * statuses, and the details of each one. Nothing from other days is included. */
export function buildTodayScheduleShareText(meetings: Meeting[]): string {
  const lines: string[] = [];
  lines.push('*My schedule today*');
  lines.push(dayjs().format('dddd, DD MMM YYYY'));
  lines.push('');
  lines.push(`Meetings today: ${meetings.length}`);

  if (meetings.length) {
    const byStatus: Partial<Record<MeetingStatus, number>> = {};
    for (const m of meetings) byStatus[m.status] = (byStatus[m.status] ?? 0) + 1;
    for (const [status, count] of Object.entries(byStatus)) {
      lines.push(`  ${STATUS_LABELS[status as MeetingStatus]}: ${count}`);
    }

    lines.push('');
    lines.push('*Details*');
    for (const m of meetings) {
      const timeLabel = m.datetime ? dayjs(m.datetime).format('hh:mm A') : 'No time set';
      const where = [m.place, m.mode ? `(${m.mode})` : null].filter(Boolean).join(' ');
      lines.push(`- ${timeLabel} · ${m.title || 'Meeting'} · ${STATUS_LABELS[m.status]}${where ? ` · ${where}` : ''}`);
    }
  }

  return lines.join('\n');
}
