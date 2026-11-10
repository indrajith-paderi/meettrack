// Core domain types. Almost everything is optional by design,
// this app never blocks the user with "required field" validation.

export type MeetingStatus = 'scheduled' | 'closed' | 'rescheduled' | 'followup';
export type MeetingMode = 'online' | 'offline' | 'call' | null;
export type ReminderUnit = 'minutes' | 'hours' | 'days';

export interface Profile {
  id: number;
  name: string | null;
  phone: string | null;
  email: string | null;
  photoUri: string | null;
  createdAt: string;
}

export interface Contact {
  id: string;
  name: string | null;
  locationId: string | null;
  departmentId: string | null;
  positionId: string | null;
  phone1: string | null;
  phone2: string | null;
  phone3: string | null;
  phoneTag1: string | null; // 'personal' | 'professional' | custom
  phoneTag2: string | null;
  phoneTag3: string | null;
  email: string | null;
  lat: number | null;
  lng: number | null;
  photoUri: string | null;
  phoneContactId: string | null;
  tags: string[]; // tag names
  createdAt: string;
  updatedAt: string;
}

export interface LocationType {
  id: string;
  name: string;
}

export interface Department {
  id: string;
  name: string;
}

export interface Position {
  id: string;
  name: string;
}

export interface LocationItem {
  id: string;
  name: string | null;
  locationTypeId: string | null;
  lat: number | null;
  lng: number | null;
  state: string | null;
  district: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Attendee {
  contactId: string | null;
  name: string; // free text allowed even without a saved contact
}

export interface MeetingReminder {
  id: string;
  meetingId: string;
  offsetMinutes: number; // minutes before the meeting's datetime
  notificationId: string | null;
  createdAt: string;
}

export interface Meeting {
  id: string;
  title: string | null;
  locationId: string | null;
  contactId: string | null;
  datetime: string | null; // ISO
  place: string | null;
  mode: MeetingMode;
  status: MeetingStatus;
  parentMeetingId: string | null; // chain reference to previous meeting
  attendees: Attendee[];
  tags: string[];
  reminders: MeetingReminder[]; // up to 3, each with its own offset
  createdAt: string;
  updatedAt: string;
}

export interface MeetingNote {
  id: string;
  meetingId: string;
  note: string | null;
  resolution: string | null;
  nextFollowupDate: string | null; // ISO
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string | null;
}
