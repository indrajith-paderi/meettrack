# Google Drive backup setup

The app backs up and restores everything through Google Drive's `appDataFolder`, a
hidden per-app storage space (the user never sees these files in their own Drive).
Sign-in uses Google's native Android Sign-In SDK, not a browser redirect, since
Google's "Android" OAuth client type only works with the native flow.

## 1. Create a Google Cloud project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a
   new project (or reuse an existing one).
2. Open **APIs & Services > Library**, search for **Google Drive API**, and enable it.

## 2. Configure the OAuth consent screen (Google Auth Platform)

1. Open **APIs & Services > OAuth consent screen** (sometimes shown as "Google Auth
   Platform > Get started").
2. App name: `MeetTrack`, support email: yours, audience: **External**, developer
   contact email: yours. Agree to the user data policy and create.
3. On the **Audience** tab, under **Test users**, add every Google account that will
   sign in while the app is unverified, sign-in is blocked for anyone not listed.
4. On the **Data Access** tab, **Add or remove scopes**, add
   `https://www.googleapis.com/auth/drive.appdata`, update.

## 3. Get the SHA-1 fingerprint for every build you'll test

Each signing key (debug keystore, each EAS build profile, a future Play Store
release key) needs its own registered Android OAuth client.

- Local Gradle build: `cd android && gradlew.bat signingReport` (or `./gradlew
  signingReport` on Mac/Linux), read the `SHA1:` line under `Variant: debug`.
- EAS Build: `npx eas-cli@latest credentials`, pick **Android > <profile> >
  Keystore**, it shows the SHA-1 directly.

## 4. Create an Android OAuth client, one per SHA-1

1. **APIs & Services > Credentials > Create Credentials > OAuth client ID** (or the
   **Clients** tab).
2. Application type: **Android**.
3. Package name: `com.indrajith.meettrack`.
4. SHA-1 certificate fingerprint: from step 3.
5. Create. Android clients don't get a client secret, repeat this for every SHA-1
   you need (debug, EAS preview, release, etc.) — the app only uses whichever
   signing key actually built the APK you're running, so Google validates it
   automatically via package name + signature. Nothing from this client ID needs
   to go into the app's code.

## 5. Create one Web OAuth client (used once, for all builds)

The native Google Sign-In SDK needs a **Web application** type client ID to
validate token audience, this is separate from the Android clients above and only
needs to exist once for the whole project.

1. **Create Credentials > OAuth client ID**.
2. Application type: **Web application**.
3. Name: anything, e.g. "MeetTrack Web (for native sign-in)".
4. Leave Authorized redirect URIs empty, it's not used for a redirect in this flow.
5. Create, copy the client ID.

## 6. Plug the web client ID into the app

Open `src/services/googleAuth.ts` and replace the placeholder:

```ts
const GOOGLE_WEB_CLIENT_ID = 'REPLACE_WITH_YOUR_WEB_OAUTH_CLIENT_ID.apps.googleusercontent.com';
```

with the client ID from step 5. Rebuild the app after changing it.

## Notes

- Only step 5 and 6 need code changes. Step 4's Android clients exist purely so
  Google recognizes your signed APK, you never reference their client IDs anywhere.
- While the OAuth consent screen is unverified, only the test users listed in step
  2 can sign in. Submitting the app for verification removes that limit, but isn't
  required for personal use.
