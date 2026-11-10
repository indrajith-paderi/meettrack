import { APP_NAME, DEVELOPER_NAME } from '../constants/app';

export interface LegalSection {
  heading: string;
  body: string;
}

export const PRIVACY_POLICY_UPDATED = '9 November 2026';

export const PRIVACY_POLICY_SECTIONS: LegalSection[] = [
  {
    heading: 'No backend server',
    body: `${APP_NAME} does not run its own server, and nothing you enter is sent anywhere. There is no company or third party collecting your data in the background. All the contacts, locations, departments, positions, meetings, notes and profile details you enter are stored only in a local database on your own device.`,
  },
  {
    heading: 'Nothing leaves your device',
    body: `${APP_NAME} has no network features at all. Everything you see in the app, your contacts, locations, meetings, notes and profile, stays in local storage on your phone. Uninstalling the app removes it permanently.`,
  },
  {
    heading: 'Permissions this app asks for',
    body: 'Contacts: used only when you choose to import a phone contact, or keep an imported contact in sync with its phone-side entry. Location: used only to save latitude/longitude on a contact when you tap "use current location." Photos: used only to set a contact or profile picture. Notifications: used only to remind you of upcoming meetings at the time you choose. None of these permissions are used to track you, and nothing collected through them ever leaves your device.',
  },
  {
    heading: 'No analytics, no ads, no tracking',
    body: `${APP_NAME} does not include any analytics SDK, advertising SDK, or tracking library. Nothing about how you use the app is measured or reported anywhere.`,
  },
  {
    heading: 'Deleting your data',
    body: 'Uninstalling the app removes everything stored locally. There is no copy anywhere else to delete.',
  },
  {
    heading: 'Contact',
    body: `Questions about this policy can be sent to the developer, ${DEVELOPER_NAME}, through the store listing this app was installed from.`,
  },
];

export const TERMS_UPDATED = '9 November 2026';

export const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: 'Acceptance',
    body: `By installing and using ${APP_NAME}, you agree to these terms. If you do not agree, please do not use the app.`,
  },
  {
    heading: 'What this app is',
    body: `${APP_NAME} is a personal productivity tool for tracking contacts, locations and meetings entirely on your own device. It is provided as-is, without warranty of any kind, express or implied.`,
  },
  {
    heading: 'Your data, your responsibility',
    body: `All data you enter is stored locally on your device, with no copy kept anywhere else. ${DEVELOPER_NAME} is not responsible for data loss from uninstalling the app, or from device loss or damage.`,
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
