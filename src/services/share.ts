import { Linking, Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Meeting, MeetingNote, Contact, SummaryStats } from '../models/types';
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

export function buildSummaryShareText(stats: SummaryStats): string {
  const lines: string[] = [];
  lines.push('*MeetTrack Summary*');
  lines.push(dayjs().format('DD MMM YYYY'));
  lines.push('');
  lines.push(`Events: ${stats.totalEvents}`);
  lines.push(`Meetings: ${stats.totalMeetings}`);
  lines.push(`  Scheduled: ${stats.meetingsByStatus.scheduled}`);
  lines.push(`  Closed: ${stats.meetingsByStatus.closed}`);
  lines.push(`  Rescheduled: ${stats.meetingsByStatus.rescheduled}`);
  lines.push(`  Follow-up: ${stats.meetingsByStatus.followup}`);
  lines.push(`Notes recorded: ${stats.totalNotes}`);
  lines.push(`Resolutions: ${stats.totalResolutions}`);
  lines.push(`Upcoming follow-ups: ${stats.upcomingFollowups}`);
  return lines.join('\n');
}
