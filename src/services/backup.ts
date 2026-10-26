import * as FileSystem from 'expo-file-system/legacy';
import { getDb, nowIso } from '../db/client';
import { CREATE_TABLES_SQL, SCHEMA_VERSION } from '../db/schema';
import { getValidAccessToken, signInWithGoogle, isGoogleSignedIn } from './googleAuth';
import { uploadBackupJson, downloadBackupJson, hasExistingBackup } from './drive';

const PHOTOS_DIR = `${FileSystem.documentDirectory}photos/`;

interface BackupPayload {
  version: number;
  exportedAt: string;
  profile: any | null;
  tags: any[];
  entityTags: any[];
  contacts: Array<any & { photoBase64?: string | null }>;
  events: any[];
  meetings: any[];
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

export async function exportAllData(): Promise<BackupPayload> {
  const db = await getDb();
  const profileRow = await db.getFirstAsync<any>('SELECT * FROM profile WHERE id = 1');
  const tags = await db.getAllAsync<any>('SELECT * FROM tags');
  const entityTags = await db.getAllAsync<any>('SELECT * FROM entity_tags');
  const contactRows = await db.getAllAsync<any>('SELECT * FROM contacts');
  const events = await db.getAllAsync<any>('SELECT * FROM events');
  const meetings = await db.getAllAsync<any>('SELECT * FROM meetings');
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
    events,
    meetings,
    meetingNotes,
  };
}

export async function backupToGoogleDrive(): Promise<void> {
  if (!(await isGoogleSignedIn())) {
    await signInWithGoogle();
  }
  const token = await getValidAccessToken();
  if (!token) throw new Error('Not signed in to Google.');
  const payload = await exportAllData();
  await uploadBackupJson(token, JSON.stringify(payload));
}

export async function checkDriveHasBackup(): Promise<boolean> {
  const token = await getValidAccessToken();
  if (!token) return false;
  return hasExistingBackup(token);
}

/** Wipes the local DB and restores everything from the Drive backup. Only call this during fresh setup. */
export async function restoreFromGoogleDrive(): Promise<void> {
  if (!(await isGoogleSignedIn())) {
    await signInWithGoogle();
  }
  const token = await getValidAccessToken();
  if (!token) throw new Error('Not signed in to Google.');
  const json = await downloadBackupJson(token);
  if (!json) throw new Error('No backup found in Google Drive for this account.');
  const payload: BackupPayload = JSON.parse(json);
  await importAllData(payload);
}

async function importAllData(payload: BackupPayload): Promise<void> {
  const db = await getDb();
  await db.execAsync(CREATE_TABLES_SQL);
  await db.execAsync(
    'DELETE FROM meeting_notes; DELETE FROM meetings; DELETE FROM events; DELETE FROM entity_tags; DELETE FROM contacts; DELETE FROM tags; DELETE FROM profile;',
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

  for (const c of payload.contacts ?? []) {
    const photoUri = await decodePhoto(c.photoBase64, `contact-${c.id}`);
    await db.runAsync(
      `INSERT INTO contacts (id, name, position, place, phone1, phone2, phone3, phone_tag1, phone_tag2, phone_tag3, email, lat, lng, photo_uri, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c.id, c.name, c.position, c.place, c.phone1, c.phone2, c.phone3,
      c.phone_tag1, c.phone_tag2, c.phone_tag3, c.email, c.lat, c.lng,
      photoUri, c.created_at, c.updated_at,
    );
  }

  for (const e of payload.events ?? []) {
    await db.runAsync(
      `INSERT INTO events (id, title, description, date, location, contact_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      e.id, e.title, e.description, e.date, e.location, e.contact_id, e.created_at, e.updated_at,
    );
  }

  for (const m of payload.meetings ?? []) {
    await db.runAsync(
      `INSERT INTO meetings (id, title, event_id, contact_id, datetime, place, mode, status, parent_meeting_id, attendees_json, reminder_minutes_before, notification_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      m.id, m.title, m.event_id, m.contact_id, m.datetime, m.place, m.mode, m.status,
      m.parent_meeting_id, m.attendees_json, m.reminder_minutes_before, null, m.created_at, m.updated_at,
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
}
