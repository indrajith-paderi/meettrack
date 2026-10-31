import { Linking, Platform, Share } from 'react-native';
import { Meeting, MeetingNote, Contact, MeetingStatus, EventItem } from '../models/types';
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
  await Share.share({ message: text });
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

export function buildEventShareText(event: EventItem, contact?: Contact | null): string {
  const lines: string[] = [`📅 Event created: ${event.title || 'Event'}`];

  const metaLines: string[] = [];
  if (event.date) metaLines.push(`🗓 ${dayjs(event.date).format('ddd, D MMM YYYY · h:mm A')}`);
  if (event.location) metaLines.push(`📍 ${event.location}`);
  if (event.tags.length) metaLines.push(`🏷 ${event.tags.join(', ')}`);
  if (metaLines.length) lines.push('', ...metaLines);

  if (event.description) lines.push('', event.description);

  if (contact) {
    const contactLines = [`👤 With: ${contact.name ?? ''}`];
    if (contact.position) contactLines.push(`   ${contact.position}`);
    const phone = contact.phone1 || contact.phone2 || contact.phone3;
    if (phone) contactLines.push(`   📞 ${phone}`);
    if (contact.email) contactLines.push(`   ✉️ ${contact.email}`);
    lines.push('', ...contactLines);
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
