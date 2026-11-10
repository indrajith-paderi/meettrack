export const SCHEMA_VERSION = 1;

export const CREATE_TABLES_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT,
  phone TEXT,
  email TEXT,
  photo_uri TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tags (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  color TEXT
);

CREATE TABLE IF NOT EXISTS entity_tags (
  tag_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  PRIMARY KEY (tag_id, entity_type, entity_id)
);
CREATE INDEX IF NOT EXISTS idx_entity_tags_entity ON entity_tags(entity_type, entity_id);

CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  name TEXT,
  position TEXT,
  place TEXT,
  phone1 TEXT,
  phone2 TEXT,
  phone3 TEXT,
  phone_tag1 TEXT,
  phone_tag2 TEXT,
  phone_tag3 TEXT,
  email TEXT,
  lat REAL,
  lng REAL,
  photo_uri TEXT,
  phone_contact_id TEXT,
  phone1_digits TEXT,
  phone2_digits TEXT,
  phone3_digits TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contacts_name ON contacts(name);
CREATE INDEX IF NOT EXISTS idx_contacts_phone_contact_id ON contacts(phone_contact_id);
CREATE INDEX IF NOT EXISTS idx_contacts_phone1_digits ON contacts(phone1_digits);
CREATE INDEX IF NOT EXISTS idx_contacts_phone2_digits ON contacts(phone2_digits);
CREATE INDEX IF NOT EXISTS idx_contacts_phone3_digits ON contacts(phone3_digits);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title TEXT,
  description TEXT,
  date TEXT,
  location TEXT,
  contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);
CREATE INDEX IF NOT EXISTS idx_events_contact ON events(contact_id);

CREATE TABLE IF NOT EXISTS location_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS positions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS locations (
  id TEXT PRIMARY KEY,
  name TEXT,
  location_type_id TEXT,
  lat REAL,
  lng REAL,
  state TEXT,
  district TEXT,
  note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_locations_name ON locations(name);
CREATE INDEX IF NOT EXISTS idx_locations_type ON locations(location_type_id);

CREATE TABLE IF NOT EXISTS meetings (
  id TEXT PRIMARY KEY,
  title TEXT,
  event_id TEXT REFERENCES events(id) ON DELETE SET NULL,
  contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL,
  datetime TEXT,
  place TEXT,
  mode TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled',
  parent_meeting_id TEXT REFERENCES meetings(id) ON DELETE SET NULL,
  attendees_json TEXT,
  reminder_minutes_before INTEGER,
  notification_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_meetings_datetime ON meetings(datetime);
CREATE INDEX IF NOT EXISTS idx_meetings_status ON meetings(status);
CREATE INDEX IF NOT EXISTS idx_meetings_parent ON meetings(parent_meeting_id);
CREATE INDEX IF NOT EXISTS idx_meetings_contact ON meetings(contact_id);
CREATE INDEX IF NOT EXISTS idx_meetings_event ON meetings(event_id);

CREATE TABLE IF NOT EXISTS meeting_notes (
  id TEXT PRIMARY KEY,
  meeting_id TEXT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  note TEXT,
  resolution TEXT,
  next_followup_date TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_meeting_notes_meeting ON meeting_notes(meeting_id);

CREATE TABLE IF NOT EXISTS meeting_reminders (
  id TEXT PRIMARY KEY,
  meeting_id TEXT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  offset_minutes INTEGER NOT NULL,
  notification_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_meeting_reminders_meeting ON meeting_reminders(meeting_id);
`;
