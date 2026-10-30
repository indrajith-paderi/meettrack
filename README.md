# MeetTrack

MeetTrack is a mobile app for tracking meetings, the contacts you meet with, and the events they belong to - with reminders so nothing gets missed. Built with Expo / React Native, it runs on Android and iOS.

## Features

- **Meetings** - schedule meetings with a date/time, place, mode (online, offline, or call), and status (scheduled, closed, rescheduled, follow-up). Chain a meeting to the one it follows up on, add attendees, tag it, and attach notes with a resolution and next follow-up date.
- **Contacts** - store contact details (name, position, place, up to three tagged phone numbers, email, photo, and location), or import them straight from the phone's address book.
- **Events** - group meetings under an event (title, description, date, location, linked contact).
- **Reminders** - attach up to three reminders per meeting, each with its own offset (minutes/hours/days before), delivered via local push notifications.
- **Today view** - see what's scheduled for the day at a glance.
- **Profile & app lock** - a personal profile, plus biometric/PIN app lock for privacy.
- **Backup & share** - export/import data and share meeting details.
- **Tags** - color-coded tags shared across meetings, contacts, and events for quick filtering.

The app is deliberately unopinionated about data entry - almost every field is optional, so it never blocks you with required-field validation.

## Tech stack

- [Expo](https://expo.dev) / React Native (SDK 58), TypeScript
- [React Navigation](https://reactnavigation.org) (bottom tabs + native stack)
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) for local, on-device storage
- [React Native Paper](https://callstack.github.io/react-native-paper/) for UI components
- [expo-notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) for reminders
- [expo-local-authentication](https://docs.expo.dev/versions/latest/sdk/local-authentication/) for app lock
- [EAS](https://docs.expo.dev/eas/index.md) for cloud builds and submission

## Project structure

```
src/
  screens/       Screen components (Meetings, Contacts, Events, Today, Profile, ...)
  navigation/     Root navigator and bottom tab navigator
  components/     Shared/reusable UI components
  db/             SQLite client, schema, and per-entity repositories
  services/       Notifications, contact sync, backup/export, app lock, sharing
  context/        App-wide React context
  models/         Core domain types (Meeting, Contact, Event, Tag, ...)
  theme/          App theme
plugins/          Custom Expo config plugins
```

## Getting started

```bash
npm install
npx expo start
```

Some native modules (SQLite, notifications, local authentication, contacts) aren't available in Expo Go - use a development build:

```bash
npx expo run:android   # or
npx expo run:ios
```

## Building & releasing

Builds are produced with EAS:

```bash
npx eas-cli@latest build --platform android
```

Released APK/AAB builds are published as assets on the project's [GitHub Releases](../../releases).
