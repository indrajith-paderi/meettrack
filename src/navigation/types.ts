export type RootStackParamList = {
  Welcome: undefined;
  Main: undefined;
  ContactForm: { contactId?: string };
  ContactDetail: { contactId: string };
  ImportContacts: undefined;
  LocationForm: { locationId?: string };
  LocationDetail: { locationId: string };
  ManageMasters: { kind: 'locationType' | 'department' | 'position' };
  MeetingForm: { meetingId?: string; locationId?: string; contactId?: string; parentMeetingId?: string; date?: string };
  MeetingDetail: { meetingId: string };
  LegalDoc: { kind: 'privacy' | 'terms' };
  Licenses: undefined;
  EditProfile: undefined;
  Appearance: undefined;
  AppLock: undefined;
  ManageLists: undefined;
  Backup: undefined;
  About: undefined;
};

export type MainTabParamList = {
  MeetingsTab: undefined;
  ContactsTab: undefined;
  LocationsTab: undefined;
  CalendarTab: undefined;
  ProfileTab: undefined;
};
