import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Web client id, used only so the native sign-in SDK can validate the token
// audience. Create it in Google Cloud Console as a "Web application" OAuth
// client (no redirect URIs needed there). See docs/GOOGLE_DRIVE_SETUP.md.
const GOOGLE_WEB_CLIENT_ID = '802165622059-m3t14tm8nk9t98ua2lu85sbja3aciptr.apps.googleusercontent.com';

const SCOPES = ['https://www.googleapis.com/auth/drive.appdata'];

let configured = false;

function ensureConfigured(): void {
  if (configured) return;
  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    scopes: SCOPES,
  });
  configured = true;
}

/** Runs the native Google sign-in flow. */
export async function signInWithGoogle(): Promise<void> {
  ensureConfigured();
  await GoogleSignin.hasPlayServices();
  await GoogleSignin.signIn();
}

/** Returns a usable Drive access token, restoring the saved session if needed, or null if never signed in. */
export async function getValidAccessToken(): Promise<string | null> {
  ensureConfigured();
  try {
    const hasPrevious = await GoogleSignin.hasPreviousSignIn();
    if (!hasPrevious) return null;
    await GoogleSignin.signInSilently();
    const tokens = await GoogleSignin.getTokens();
    return tokens.accessToken;
  } catch {
    return null;
  }
}

export async function isGoogleSignedIn(): Promise<boolean> {
  ensureConfigured();
  return GoogleSignin.hasPreviousSignIn();
}

export async function signOutGoogle(): Promise<void> {
  ensureConfigured();
  await GoogleSignin.signOut();
}
