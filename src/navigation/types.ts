export type RootStackParamList = {
  Welcome: undefined;
  Main: undefined;
  ContactForm: { contactId?: string };
  ContactDetail: { contactId: string };
  ImportContacts: undefined;
  LocationForm: { locationId?: string };
  LocationDetail: { locationId: string };
  ManageMasters: { kind: 'locationType' | 'department' | 'position' };
  MeetingForm: { meetingId?: string; locationId?: string; contactId?: string; parentMeetingId?: string };
  MeetingDetail: { meetingId: string };
  LegalDoc: { kind: 'privacy' | 'terms' };
  Licenses: undefined;
};

export type MainTabParamList = {
  MeetingsTab: undefined;
  ContactsTab: undefined;
  LocationsTab: undefined;
  TodayTab: undefined;
  ProfileTab: undefined;
};
