export type RootStackParamList = {
  Welcome: undefined;
  Main: undefined;
  ContactForm: { contactId?: string };
  ContactDetail: { contactId: string };
  ImportContacts: undefined;
  EventForm: { eventId?: string };
  EventDetail: { eventId: string };
  MeetingForm: { meetingId?: string; eventId?: string; contactId?: string; parentMeetingId?: string };
  MeetingDetail: { meetingId: string };
  LegalDoc: { kind: 'privacy' | 'terms' };
  Licenses: undefined;
};

export type MainTabParamList = {
  MeetingsTab: undefined;
  ContactsTab: undefined;
  EventsTab: undefined;
  TodayTab: undefined;
  ProfileTab: undefined;
};
