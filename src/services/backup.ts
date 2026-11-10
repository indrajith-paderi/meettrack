import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getDb, nowIso } from '../db/client';
import { CREATE_TABLES_SQL, SCHEMA_VERSION } from '../db/schema';
import { listMeetings } from '../db/repositories/meetings';
import { scheduleMeetingReminder } from './notifications';

const PHOTOS_DIR = `${FileSystem.documentDirectory}photos/`;
const BACKUP_FILE_NAME = 'meettrack-backup.json';

interface BackupPayload {
  version: number;
  exportedAt: string;
  profile: any | null;
  tags: any[];
  entityTags: any[];
  contacts: (any & { photoBase64?: string | null })[];
  locationTypes: any[];
  departments: any[];
  positions: any[];
  locations: any[];
  meetings: any[];
  meetingReminders: any[];
  meetingNotes: any[];
}

async function ensurePhotosDir() {
  const info = await FileSystem.getInfoAsync(PHOTOS_DIR);
  if (!info.exists) await FileSystem.makeDirectoryAsync(PHOTOS_DIR, { intermediates: true });
}

async function encodePhoto(uri: string | null): Promise<string | null> {
  if (!uri) return null;
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) return null;
    return await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  } catch {
    return null;
  }
}

async function decodePhoto(base64: string | null, filenameHint: string): Promise<string | null> {
  if (!base64) return null;
  await ensurePhotosDir();
  const path = `${PHOTOS_DIR}${filenameHint}.jpg`;
  await FileSystem.writeAsStringAsync(path, base64, { encoding: FileSystem.EncodingType.Base64 });
  return path;
}

/** Gathers everything in the local database into one plain-JSON payload, with photos
 * inlined as base64 so a single file holds the full backup. */
export async function exportAllData(): Promise<BackupPayload> {
  const db = await getDb();
  const profileRow = await db.getFirstAsync<any>('SELECT * FROM profile WHERE id = 1');
  const tags = await db.getAllAsync<any>('SELECT * FROM tags');
  const entityTags = await db.getAllAsync<any>('SELECT * FROM entity_tags');
  const contactRows = await db.getAllAsync<any>('SELECT * FROM contacts');
  const locationTypes = await db.getAllAsync<any>('SELECT * FROM location_types');
  const departments = await db.getAllAsync<any>('SELECT * FROM departments');
  const positions = await db.getAllAsync<any>('SELECT * FROM positions');
  const locations = await db.getAllAsync<any>('SELECT * FROM locations');
  const meetings = await db.getAllAsync<any>('SELECT * FROM meetings');
  const meetingReminders = await db.getAllAsync<any>('SELECT * FROM meeting_reminders');
  const meetingNotes = await db.getAllAsync<any>('SELECT * FROM meeting_notes');

  const contacts = await Promise.all(
    contactRows.map(async (c) => ({ ...c, photoBase64: await encodePhoto(c.photo_uri) })),
  );
  const profile = profileRow
    ? { ...profileRow, photoBase64: await encodePhoto(profileRow.photo_uri) }
    : null;

  return {
    version: SCHEMA_VERSION,
    exportedAt: nowIso(),
    profile,
    tags,
    entityTags,
    contacts,
    locationTypes,
    departments,
    positions,
    locations,
    meetings,
    meetingReminders,
    meetingNotes,
  };
}

/** Writes the full backup to a local file and returns its uri. */
export async function exportBackupToFile(): Promise<string> {
  const payload = await exportAllData();
  const uri = `${FileSystem.cacheDirectory}${BACKUP_FILE_NAME}`;
  await FileSystem.writeAsStringAsync(uri, JSON.stringify(payload), { encoding: FileSystem.EncodingType.UTF8 });
  return uri;
}

/** Writes the backup file, then hands it to the OS share sheet so the user can save it
 * anywhere they like (Files, Drive, email, etc). MeetTrack itself never uploads it. */
export async function shareBackupFile(): Promise<void> {
  const uri = await exportBackupToFile();
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/json', dialogTitle: 'Save MeetTrack backup' });
  }
}

/** Lets the user pick a previously-exported backup file and restores everything from it,
 * wiping whatever is currently in the local database first. */
export async function pickAndRestoreBackup(): Promise<{ status: 'restored' | 'canceled' | 'error'; message?: string }> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', 'application/octet-stream'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled || !result.assets?.[0]) return { status: 'canceled' };

  try {
    const json = await FileSystem.readAsStringAsync(result.assets[0].uri, { encoding: FileSystem.EncodingType.UTF8 });
    const payload: BackupPayload = JSON.parse(json);
    await importAllData(payload);
    return { status: 'restored' };
  } catch (e: any) {
    return { status: 'error', message: e?.message ?? 'That file could not be read as a MeetTrack backup.' };
  }
}

async function importAllData(payload: BackupPayload): Promise<void> {
  const db = await getDb();
  await db.execAsync(CREATE_TABLES_SQL);
  await db.execAsync(
    `DELETE FROM meeting_reminders; DELETE FROM meeting_notes; DELETE FROM meetings;
     DELETE FROM entity_tags; DELETE FROM contacts; DELETE FROM locations;
     DELETE FROM location_types; DELETE FROM departments; DELETE FROM positions;
     DELETE FROM tags; DELETE FROM profile;`,
  );

  if (payload.profile) {
    const photoUri = await decodePhoto(payload.profile.photoBase64, 'profile');
    await db.runAsync(
      'INSERT INTO profile (id, name, phone, email, photo_uri, created_at) VALUES (1, ?, ?, ?, ?, ?)',
      payload.profile.name,
      payload.profile.phone,
      payload.profile.email,
      photoUri,
      payload.profile.created_at,
    );
  }

  for (const t of payload.tags ?? []) {
    await db.runAsync('INSERT INTO tags (id, name, color) VALUES (?, ?, ?)', t.id, t.name, t.color);
  }

  for (const lt of payload.locationTypes ?? []) {
    await db.runAsync('INSERT INTO location_types (id, name, created_at) VALUES (?, ?, ?)', lt.id, lt.name, lt.created_at);
  }

  for (const d of payload.departments ?? []) {
    await db.runAsync('INSERT INTO departments (id, name, created_at) VALUES (?, ?, ?)', d.id, d.name, d.created_at);
  }

  for (const p of payload.positions ?? []) {
    await db.runAsync('INSERT INTO positions (id, name, created_at) VALUES (?, ?, ?)', p.id, p.name, p.created_at);
  }

  for (const l of payload.locations ?? []) {
    await db.runAsync(
      `INSERT INTO locations (id, name, location_type_id, lat, lng, state, district, note, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      l.id, l.name, l.location_type_id, l.lat, l.lng, l.state, l.district, l.note, l.created_at, l.updated_at,
    );
  }

  for (const c of payload.contacts ?? []) {
    const photoUri = await decodePhoto(c.photoBase64, `contact-${c.id}`);
    await db.runAsync(
      `INSERT INTO contacts (id, name, location_id, department_id, position_id, phone1, phone2, phone3, phone_tag1, phone_tag2, phone_tag3, email, lat, lng, photo_uri, phone_contact_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c.id, c.name, c.location_id, c.department_id, c.position_id, c.phone1, c.phone2, c.phone3,
      c.phone_tag1, c.phone_tag2, c.phone_tag3, c.email, c.lat, c.lng,
      photoUri, c.phone_contact_id, c.created_at, c.updated_at,
    );
  }

  for (const m of payload.meetings ?? []) {
    await db.runAsync(
      `INSERT INTO meetings (id, title, location_id, contact_id, datetime, place, mode, status, parent_meeting_id, attendees_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      m.id, m.title, m.location_id, m.contact_id, m.datetime, m.place, m.mode, m.status,
      m.parent_meeting_id, m.attendees_json, m.created_at, m.updated_at,
    );
  }

  for (const r of payload.meetingReminders ?? []) {
    // Notification ids from the old device are meaningless here, every reminder is
    // rescheduled fresh right after import (see below).
    await db.runAsync(
      'INSERT INTO meeting_reminders (id, meeting_id, offset_minutes, notification_id, created_at) VALUES (?, ?, ?, NULL, ?)',
      r.id, r.meeting_id, r.offset_minutes, r.created_at,
    );
  }

  for (const n of payload.meetingNotes ?? []) {
    await db.runAsync(
      `INSERT INTO meeting_notes (id, meeting_id, note, resolution, next_followup_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      n.id, n.meeting_id, n.note, n.resolution, n.next_followup_date, n.created_at,
    );
  }

  for (const et of payload.entityTags ?? []) {
    await db.runAsync(
      'INSERT OR IGNORE INTO entity_tags (tag_id, entity_type, entity_id) VALUES (?, ?, ?)',
      et.tag_id, et.entity_type, et.entity_id,
    );
  }

  const scheduled = await listMeetings({ status: 'scheduled' });
  for (const m of scheduled) {
    if (m.reminders.length) await scheduleMeetingReminder(m);
  }
}
