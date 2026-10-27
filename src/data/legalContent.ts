import { APP_NAME, DEVELOPER_NAME } from '../constants/app';

export interface LegalSection {
  heading: string;
  body: string;
}

export const PRIVACY_POLICY_UPDATED = '27 October 2026';

export const PRIVACY_POLICY_SECTIONS: LegalSection[] = [
  {
    heading: 'No backend server',
    body: `${APP_NAME} does not run its own server. There is no company or third party collecting your data in the background. All the contacts, events, meetings, notes and profile details you enter are stored only in a local database on your own device.`,
  },
  {
    heading: 'What leaves your device',
    body: 'The only data that ever leaves your device is a backup file, and only if you choose to use the Google Drive backup feature. That backup is written to a hidden, app-only folder inside your own Google Drive account. It is never sent to the developer, never shared with any third party, and never used for analytics or advertising.',
  },
  {
    heading: 'Permissions this app asks for',
    body: 'Location: used only to save latitude/longitude on a contact when you tap "use current location." Photos: used only to set a contact or profile picture. Notifications: used only to remind you of upcoming meetings at the time you choose. None of these permissions are used to track you, and nothing collected through them leaves your device except inside your own optional Drive backup.',
  },
  {
    heading: 'No analytics, no ads, no tracking',
    body: `${APP_NAME} does not include any analytics SDK, advertising SDK, or tracking library. Nothing about how you use the app is measured or reported anywhere.`,
  },
  {
    heading: 'Deleting your data',
    body: 'Uninstalling the app removes everything stored locally. If you used Google Drive backup, you can delete that backup file from within Google Drive\'s app-data management, or by revoking the app\'s Drive access from your Google Account settings.',
  },
  {
    heading: 'Contact',
    body: `Questions about this policy can be sent to the developer, ${DEVELOPER_NAME}, through the store listing this app was installed from.`,
  },
];

export const TERMS_UPDATED = '27 October 2026';

export const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: 'Acceptance',
    body: `By installing and using ${APP_NAME}, you agree to these terms. If you do not agree, please do not use the app.`,
  },
  {
    heading: 'What this app is',
    body: `${APP_NAME} is a personal productivity tool for tracking contacts, events and meetings on your own device, with an optional backup to your own Google Drive. It is provided as-is, without warranty of any kind, express or implied.`,
  },
  {
    heading: 'Your data, your responsibility',
    body: `All data you enter is stored locally on your device. ${DEVELOPER_NAME} is not responsible for data loss from uninstalling the app, device loss or damage, or Google Drive account issues. Using the backup feature regularly is recommended if the data matters to you.`,
  },
  {
    heading: 'Changes to the app',
    body: 'Features, screens and behavior may change between versions as the app is improved.',
  },
  {
    heading: 'Contact',
    body: `For questions about these terms, contact the developer, ${DEVELOPER_NAME}, through the store listing this app was installed from.`,
  },
];
