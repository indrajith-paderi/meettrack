# Google Drive backup setup

The app backs up and restores everything through Google Drive's `appDataFolder`, a
hidden per-app storage space (the user never sees these files in their own Drive).
This needs one Google Cloud project and one Android OAuth client, set up once.

## 1. Create a Google Cloud project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a
   new project (or reuse an existing one).
2. Open **APIs & Services > Library**, search for **Google Drive API**, and enable it.

## 2. Configure the OAuth consent screen

1. Open **APIs & Services > OAuth consent screen**.
2. Choose **External** (unless you have a Google Workspace org and want Internal).
3. Fill in the app name, support email and developer contact email.
4. Under **Scopes**, add `https://www.googleapis.com/auth/drive.appdata`.
5. Under **Test users**, add the Google account(s) that will use the app while it's
   unpublished. Google limits unverified apps to its listed test users.

## 3. Get your signing key's SHA-1 fingerprint

Run this on the machine that builds the APK (where `android/app/debug.keystore`
lives, or wherever your release keystore lives):

```
keytool -list -v -keystore android/app/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

Copy the `SHA1:` value. Repeat with your release keystore once you have one, since
each signing key needs its own OAuth client.

## 4. Create the Android OAuth client

1. Open **APIs & Services > Credentials > Create Credentials > OAuth client ID**.
2. Application type: **Android**.
3. Package name: `com.indrajith.meettrack`.
4. SHA-1 certificate fingerprint: paste the value from step 3.
5. Create it, then copy the generated client ID (it ends in
   `.apps.googleusercontent.com`). Android clients don't get a client secret, the
   app authenticates with PKCE instead.

## 5. Plug the client ID into the app

Open `src/services/googleAuth.ts` and replace the placeholder:

```ts
export const GOOGLE_ANDROID_CLIENT_ID = 'REPLACE_WITH_YOUR_ANDROID_OAUTH_CLIENT_ID.apps.googleusercontent.com';
```

with the client ID from step 4. Rebuild the app after changing it.

## Notes

- If you later build a release APK with a different keystore, create a second
  Android OAuth client for that keystore's SHA-1 and swap the client ID in before
  shipping a release build (or keep both clients and pick per build).
- While the OAuth consent screen is unverified, only the test users you listed in
  step 2 can sign in. Submitting the app for verification removes that limit, but
  isn't required for personal use.
