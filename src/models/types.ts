// Core domain types. Almost everything is optional by design,
// this app never blocks the user with "required field" validation.

export type MeetingStatus = 'scheduled' | 'closed' | 'rescheduled' | 'followup';
export type MeetingMode = 'online' | 'offline' | null;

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
  position: string | null;
  place: string | null;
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

export interface EventItem {
  id: string;
  title: string | null;
  description: string | null;
  date: string | null; // ISO
  location: string | null;
  contactId: string | null; // linked contact
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Attendee {
  contactId: string | null;
  name: string; // free text allowed even without a saved contact
}

export interface Meeting {
  id: string;
  title: string | null;
  eventId: string | null;
  contactId: string | null;
  datetime: string | null; // ISO
  place: string | null;
  mode: MeetingMode;
  status: MeetingStatus;
  parentMeetingId: string | null; // chain reference to previous meeting
  attendees: Attendee[];
  tags: string[];
  reminderMinutesBefore: number | null;
  notificationId: string | null;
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

export interface SummaryStats {
  totalEvents: number;
  totalMeetings: number;
  meetingsByStatus: Record<MeetingStatus, number>;
  totalNotes: number;
  totalResolutions: number;
  upcomingFollowups: number;
}
